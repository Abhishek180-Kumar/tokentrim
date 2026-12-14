import Calculator from "@/components/Calculator";

export default function Home() {
  return (
    <>
      <h1>Your LLM bill, line by line.</h1>
      <p className="sub">Tell us what you run. We show which cheaper model fits, which pricing levers you&apos;re missing, and what it adds up to. No login.</p>
      <Calculator />
    </>
  );
}
