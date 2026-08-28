import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <div className="pageHeader">
        <h1>ページが見つかりません</h1>
        <p>URLを確認するか、親比較へ戻ってください。</p>
      </div>
      <Link href="/">親比較へ戻る</Link>
    </>
  );
}
