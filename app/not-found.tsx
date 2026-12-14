import Link from "next/link";
export default function NotFound() {
  return (<><h1>Report not found.</h1><p className="sub">The link may be wrong or the report was removed. <Link href="/">Run a new one.</Link></p></>);
}
