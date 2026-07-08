import Head from "next/head";
import Link from "next/link";
import NoticeForm from "../../components/NoticeForm";

export default function NewNoticePage() {
  return (
    <>
      <Head>
        <title>Add Notice | Reno Notice Board</title>
      </Head>
      <main className="page-shell form-page">
        <Link className="back-link" href="/">
          Back to notices
        </Link>
        <section className="form-panel">
          <p className="eyebrow">Create</p>
          <h1>Add a new notice</h1>
          <p className="subtext">
            Publish a clear announcement with category, priority and schedule.
          </p>
          <NoticeForm />
        </section>
      </main>
    </>
  );
}
