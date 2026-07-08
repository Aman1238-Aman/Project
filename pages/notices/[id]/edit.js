import Head from "next/head";
import Link from "next/link";
import NoticeForm from "../../../components/NoticeForm";
import { getNotice } from "../../../lib/noticesRepository";

export async function getServerSideProps({ params }) {
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return { notFound: true };
  }

  const notice = await getNotice(id);

  if (!notice) {
    return { notFound: true };
  }

  return {
    props: {
      notice
    }
  };
}

export default function EditNoticePage({ notice }) {
  return (
    <>
      <Head>
        <title>Edit Notice | Reno Notice Board</title>
      </Head>
      <main className="page-shell form-page">
        <Link className="back-link" href="/">
          Back to notices
        </Link>
        <section className="form-panel">
          <p className="eyebrow">Update</p>
          <h1>Edit notice</h1>
          <p className="subtext">
            The same form is used for create and edit, pre-filled with current values.
          </p>
          <NoticeForm mode="edit" initialNotice={notice} />
        </section>
      </main>
    </>
  );
}
