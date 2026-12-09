import s from "./EmailStatus.module.scss";

const EmailStatus = ({ jobs = [], total = 0 }) => {
  if (!total) return null;

  const completed = jobs.filter(({ status }) => status === "completed").length;

  const failed = jobs.filter(({ status }) => status === "failed").length;

  const notFound = jobs.filter(({ status }) => status === "not_found").length;

  const finished = completed + failed + notFound;
  const pending = total - finished;
  const progress = Math.round((finished / total) * 100);

  return (
    <div className={s.status}>
      <div className={s.header}>
        <span>E-Mail-Versand</span>
        <span>{progress}%</span>
      </div>

      <progress value={finished} max={total} />

      <div>Gesamt: {total}</div>
      <div>Erfolgreich: {completed}</div>
      <div>Ausstehend: {pending}</div>
      <div>Fehlgeschlagen: {failed}</div>

      {notFound > 0 && <div>Nicht gefunden: {notFound}</div>}
    </div>
  );
};

export default EmailStatus;
