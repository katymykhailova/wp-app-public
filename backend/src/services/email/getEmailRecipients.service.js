import getAllPersonalService from "../personal/getAllPersonal.service.js";

const getEmailRecipients = async () => {
  const personal = await getAllPersonalService();

  return personal.filter(
    (person) => typeof person.email === "string" && person.email.trim() !== "",
  );
};

export default getEmailRecipients;
