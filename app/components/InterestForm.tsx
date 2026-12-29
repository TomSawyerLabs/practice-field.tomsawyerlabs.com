import {
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type InputEvent,
} from "react";
import {
  Button,
  FieldError,
  FieldErrorContext,
  Form,
  Input,
  Label,
  Text,
  TextArea,
  TextField,
  type TextFieldProps,
} from "react-aria-components";
import {
  INTEREST_PATH,
  LIMITS,
  TEAM_PATH,
  cleanTeam,
  formatPhone,
  isEmail,
  isPhone,
  isTeamNumber,
  type InterestField,
} from "~/interest";
import { CONTACT_EMAIL } from "~/site";
import { humanToken, loadTurnstile } from "~/turnstile";

const SEND_TIMEOUT_MS = 30_000;
// Long enough not to look up each digit on the way to the whole number.
const LOOKUP_DELAY_MS = 400;

/** Whose team number it is, or "" until that's known. */
function useTeamName(number: string): string {
  const [found, setFound] = useState({ number: "", says: "" });
  useEffect(() => {
    if (!isTeamNumber(number)) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(TEAM_PATH + number, {
          signal: stop.signal,
        });
        if (!response.ok) return;
        const { name } = (await response.json()) as { name: string | null };
        if (stop.signal.aborted) return;
        setFound({
          number,
          says: name ?? "Team not found. You can still send.",
        });
      } catch {
        // Typed over, or offline. The form works without the name.
      }
    }, LOOKUP_DELAY_MS);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [number]);
  return found.number === number ? found.says : "";
}

/** Empty while an error shows, so a screen reader doesn't read both. */
function FieldHint({ children }: { children: string }) {
  const error = useContext(FieldErrorContext);
  return (
    <Text slot="description" className="field-hint" role="status">
      {error?.isInvalid ? "" : children}
    </Text>
  );
}

function Field({
  name,
  label,
  missing,
  eitherOr,
  multiline,
  placeholder,
  hint,
  clean,
  validate,
  ...props
}: Omit<TextFieldProps, "children" | "name"> & {
  name: InterestField;
  label: string;
  /** What to say when it's empty. Without this, the field is optional. */
  missing?: string;
  /** One of two fields to fill in, so not marked optional. */
  eitherOr?: boolean;
  multiline?: boolean;
  /** An example of what to type. */
  placeholder?: string;
  /** What the answer means. "" until that's known. */
  hint?: string;
  /** Tidies the answer as it's typed or pasted. Undefined refuses the change. */
  clean?: (value: string, previous: string) => string | undefined;
}) {
  const accepted = useRef("");

  // Runs before the field's own onChange, which then reads the cleaned value.
  function cleanInput(event: InputEvent<HTMLInputElement>) {
    if (!clean) return;
    const input = event.currentTarget;
    const caret = input.selectionStart ?? input.value.length;
    let before = input.value.slice(0, caret);
    let after = input.value.slice(caret);
    // What's typed before a phone number's +1 goes after it.
    if (
      before &&
      accepted.current.startsWith("+1") &&
      /^\+?1( |$)/.test(after)
    ) {
      before = `+1${before.replace("+", "")}`;
      after = after.replace(/^\+?1/, "");
    }
    // Deleting a mark that cleaning puts back deletes the digit past it, except
    // the first, the country code.
    if (clean(input.value, accepted.current) === accepted.current) {
      const { inputType } = event.nativeEvent;
      if (inputType === "deleteContentBackward") {
        before = before.replace(/^(.*[\dx].*)[\dx]([^\dx]*)$/, "$1$2");
      } else if (inputType === "deleteContentForward") {
        after = after.replace(/[\dx]/, "");
      }
    }
    const cleaned = clean(before + after, accepted.current);
    // One digit too many is refused, not cut from the end.
    const next =
      cleaned === undefined || cleaned.length > LIMITS[name]
        ? accepted.current
        : cleaned;
    accepted.current = next;
    if (next === input.value) return;
    input.value = next;
    // Keep the same digits after the cursor.
    const count = (text: string) => text.replace(/[^\dx]/g, "").length;
    let position = next.length;
    if (after) {
      while (position > 0 && count(next.slice(position)) < count(after)) {
        position--;
      }
      while (position > 0 && /[^\dx]/.test(next[position - 1])) position--;
    }
    input.setSelectionRange(position, position);
  }

  return (
    <TextField
      {...props}
      name={name}
      isRequired={missing !== undefined}
      aria-describedby={eitherOr ? "interest-either" : undefined}
      // The browser would cut a paste to length before it's cleaned.
      maxLength={clean ? undefined : LIMITS[name]}
      // The browser counts spaces as an answer.
      validate={(value) =>
        missing !== undefined && value && !value.trim()
          ? missing
          : validate?.(value)
      }
      // A head start. If it fails, sending tries again.
      onFocus={() => void loadTurnstile().catch(() => {})}
      className={`field field-${name}`}
    >
      <Label>
        {label}
        {missing === undefined && !eitherOr && (
          <span className="field-optional"> (optional)</span>
        )}
      </Label>
      {multiline ? (
        <TextArea rows={5} />
      ) : (
        <Input placeholder={placeholder} onInput={cleanInput} />
      )}
      {hint !== undefined && <FieldHint>{hint}</FieldHint>}
      <FieldError className="field-error">
        {({ validationDetails, validationErrors }) =>
          validationDetails.valueMissing ? missing : validationErrors.join(" ")
        }
      </FieldError>
    </TextField>
  );
}

export function InterestForm() {
  const [state, setState] = useState<"idle" | "sending" | "failed" | "sent">(
    "idle",
  );
  // Before the page's script runs, submitting would leave the page.
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [team, setTeam] = useState("");
  const teamName = useTeamName(team);
  const [emailKey, setEmailKey] = useState(0);
  const hasPhone = phone.trim() !== "";
  const human = useRef<HTMLDivElement>(null);
  const sent = useRef<HTMLDivElement>(null);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (state === "sent") sent.current?.focus();
  }, [state]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    try {
      const token = await humanToken(human.current!);
      const response = await fetch(INTEREST_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, token }),
        signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`The form got ${response.status}`);
      setState("sent");
    } catch (error) {
      console.error(error);
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <div className="interest-sent" ref={sent} tabIndex={-1} role="status">
        <strong>Message sent.</strong> We’ll be in touch.
      </div>
    );
  }

  return (
    <>
      <p className="interest-intro">
        An adult mentor should fill this in.{" "}
        <span id="interest-either">
          Give an email address, a phone number, or both.
        </span>
      </p>
      <Form
        className="interest-form"
        aria-labelledby="interest-title"
        method="post"
        action={INTEREST_PATH}
        onSubmit={send}
      >
        <Field
          name="name"
          label="Mentor’s name"
          autoComplete="name"
          missing="Enter your name."
        />
        <Field
          name="team"
          label="FRC team number"
          inputMode="numeric"
          placeholder="####"
          clean={cleanTeam}
          value={team}
          onChange={setTeam}
          hint={teamName}
          missing="Enter your team number."
          validate={(value) =>
            !value.trim() || isTeamNumber(value)
              ? null
              : "Enter only the number."
          }
        />
        <Field
          key={emailKey}
          name="email"
          label="Mentor’s email"
          type="email"
          placeholder="name@example.org"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          eitherOr
          validate={(value) => {
            if (value.trim()) {
              return isEmail(value) ? null : "Enter a full email address.";
            }
            return hasPhone ? null : "Enter an email or phone number.";
          }}
        />
        <Field
          name="phone"
          label="Mentor’s phone number"
          type="tel"
          placeholder="+1 (650) 555-0100"
          clean={formatPhone}
          autoComplete="tel"
          value={phone}
          onChange={(value) => {
            setPhone(value);
            // An empty email field may say to enter one or the other. Remaking
            // the field is how to drop that.
            if (!hasPhone && !email.trim()) setEmailKey((key) => key + 1);
          }}
          eitherOr
          validate={(value) =>
            !value.trim() || isPhone(value)
              ? null
              : "Enter a full phone number."
          }
        />
        <Field name="knows" label="Do you know a team that uses the field?" />
        <Field
          name="message"
          label="Message"
          multiline
          missing="Enter a message."
        />
        <div className="interest-send">
          <div className="interest-human" ref={human} />
          <Button
            type="submit"
            className="button"
            isDisabled={!ready}
            isPending={state === "sending"}
          >
            {state === "sending" ? "Sending…" : "Send"}
          </Button>
          <div role="alert">
            {state === "failed" && (
              <p className="interest-failed">
                Your message didn’t send. Try again, or email{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            )}
          </div>
        </div>
      </Form>
      <p className="interest-credit">
        Team names are{" "}
        <a href="https://www.thebluealliance.com/">
          powered by The Blue Alliance
        </a>
        .
      </p>
    </>
  );
}
