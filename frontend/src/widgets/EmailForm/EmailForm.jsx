import { useState, useEffect } from "react";
import clsx from "clsx";

import Dropdown from "@/shared/ui/Dropdown";
import Inputlist from "@/shared/ui/Inputlist";
import Actions from "@/shared/ui/Actions";

import EmailStatus from "./ui/EmailStatus";

import s from "./EmailForm.module.scss";

const EmailForm = ({
  recipients = [],
  onSend,
  isSending = false,
  isEmailFormOpen,
  emailFormRef,
  emailJobs = [],
  totalJobs = 0,
}) => {
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    if (!isEmailFormOpen) {
      setSelectedRecipients([]);
      setSubject("");
      setText("");
      setIsDropdownOpen(false);
    }
  }, [isEmailFormOpen]);

  const handleRecipientChange = (key) => {
    setSelectedRecipients((prev) =>
      prev.includes(key)
        ? prev.filter((email) => email !== key)
        : [...prev, key],
    );
  };

  const handleSend = () => {
    if (isSending || !selectedRecipients.length || !subject.trim()) return;

    onSend({
      to: selectedRecipients,
      subject: subject.trim(),
      text,
    });
  };

  return (
    <div
      className={clsx(s.form, { [s.active]: isEmailFormOpen })}
      ref={emailFormRef}
    >
      <Dropdown
        placeholder={`Empfänger (${selectedRecipients.length})`}
        isOpen={isDropdownOpen}
        onToggle={() => setIsDropdownOpen((prev) => !prev)}
        width="100%"
      >
        <Inputlist
          checkList={recipients
            .filter(({ email }) => email?.trim())
            .map(({ email, name }) => ({
              key: email,
              label: `${name} (${email})`,
              checked: selectedRecipients.includes(email),
            }))}
          handleChange={handleRecipientChange}
        />
      </Dropdown>

      <input
        type="text"
        placeholder="Betreff"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />

      <textarea
        placeholder="Nachricht"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
      />

      <Actions.Button outlined withText onClick={handleSend}>
        <div>{isSending ? "Wird eingeplant..." : "Senden"}</div>
      </Actions.Button>
      <EmailStatus jobs={emailJobs} total={totalJobs} />
    </div>
  );
};

export default EmailForm;
