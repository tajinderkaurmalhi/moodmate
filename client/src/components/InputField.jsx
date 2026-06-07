export default function InputField({ type = "text", ...props }) {
  return (
    <input
      type={type}
      {...props}
      className="w-full h-11 px-4 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-400"
    />
  );
}
