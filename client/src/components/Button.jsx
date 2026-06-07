export default function Button({ children, ...props }) {
  return (
    <button
      {...props}
      className="w-full h-11 rounded-xl bg-indigo-500 text-white hover:bg-indigo-600"
    >
      {children}
    </button>
  );
}
