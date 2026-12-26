import {
  getAuthEmailSuffix,
  isFullEmailLogin,
  normalizeLoginInput,
  normalizeUsernameInput,
} from "../utils/authEmail";

type AuthUsernameInputProps = {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  autoComplete?: string;
  mode?: "login" | "register";
};

export function AuthUsernameInput({
  value,
  onChange,
  id,
  placeholder = "yourname",
  autoComplete = "username",
  mode = "register",
}: AuthUsernameInputProps) {
  const suffix = getAuthEmailSuffix();
  const showSuffix = mode === "register" || !isFullEmailLogin(value);
  const loginUsesEmail = mode === "login" && isFullEmailLogin(value);

  const handleChange = (raw: string) => {
    if (mode === "login") {
      onChange(normalizeLoginInput(raw));
      return;
    }
    onChange(normalizeUsernameInput(raw));
  };

  return (
    <div className="flex min-h-13.5 w-full items-center overflow-hidden rounded-[18px] bg-surface-low font-bold">
      <input
        id={id}
        autoComplete={loginUsesEmail ? "email" : autoComplete}
        placeholder={loginUsesEmail ? "you@example.com" : placeholder}
        type="text"
        inputMode={loginUsesEmail ? "email" : "text"}
        spellCheck={false}
        value={value}
        className="min-w-0 flex-1 border-0 bg-transparent px-4 py-3 outline-none"
        onChange={(event) => handleChange(event.target.value)}
      />
      {showSuffix ? (
        <span className="shrink-0 border-l border-[#d5e3e6]/80 px-3 text-sm font-black text-primary">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
