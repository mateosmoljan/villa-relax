"use client";
import { FormEvent, useCallback, useRef, useState } from "react";
import HolidayHome from "./Inputs/HolidayHome";
import Adults from "./Inputs/Adults";
import Children from "./Inputs/Children";
import { IoIosSend } from "react-icons/io";
import DataRangeComponent, { StaySelection } from "./Inputs/DateRangeComponent";
import emailjs from "@emailjs/browser";
import { useLocale } from "next-intl";
import "./style.css";
import en from "@/messages/en.json";
import de from "@/messages/de.json";
import hr from "@/messages/hr.json";
import it from "@/messages/it.json";
import {
  MAX_GUESTS,
  exceedsGuestCapacity,
  getStayIssues,
  isSameDay,
  parseFormDate,
} from "@/lib/stayRules";

const formCopy = { en, de, hr, it };

function formMessage(locale: string, key: "min_stay" | "unavailable_dates" | "max_guests") {
  const copy = formCopy[locale as keyof typeof formCopy] ?? formCopy.en;
  return copy.Contact.Contact_Form[key].replace("{count}", String(MAX_GUESTS));
}

function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const locale = useLocale();
  const [messageSent, setMessageSent] = useState<boolean>(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [guestError, setGuestError] = useState<string | null>(null);
  const [stay, setStay] = useState<StaySelection>({
    arrival: null,
    departure: null,
    touched: false,
  });

  const onStayChange = useCallback((next: StaySelection) => {
    setStay(next);
  }, []);

  const dateIssues =
    submitAttempted ||
    (stay.touched &&
      stay.arrival &&
      stay.departure &&
      !isSameDay(stay.arrival, stay.departure))
      ? getStayIssues(stay.arrival, stay.departure)
      : [];

  const dateErrors = dateIssues.map((issue) =>
    issue === "min_stay" ? formMessage(locale, "min_stay") : formMessage(locale, "unavailable_dates")
  );

  const sendEmail = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const data = new FormData(e.currentTarget);
    const arrival = parseFormDate(String(data.get("arrivalDate") ?? ""));
    const departure = parseFormDate(String(data.get("departureDate") ?? ""));
    const adults = Number(data.get("adults"));
    const children = Number(data.get("children"));
    const issues = getStayIssues(arrival, departure);
    const tooManyGuests = exceedsGuestCapacity(adults, children);

    setGuestError(tooManyGuests ? formMessage(locale, "max_guests") : null);

    if (issues.length > 0 || tooManyGuests) {
      setMessageSent(false);
      return;
    }

    setMessageSent(true);

    setTimeout(() => {
      setMessageSent(false);
    }, 10000);

    if (form.current) {
      emailjs
        .sendForm("service_p2iywvo", "template_keliezd", form.current, {
          publicKey: "6dFhP40mDaFV_lKRM",
        })
        .then(
          () => {
            form.current?.reset();
          },
          (error) => {
            console.log("FAILED...", error.text);
          }
        );
    }
  };

  return (
    <div className="rounded-md px-6 py-8 custom_border shadow-md bg-gray-100">
      <form ref={form} onSubmit={sendEmail} className="w-full">
        <div className="flex flex-col sm:flex-row w-full items-end">
          <div className="w-full sm:w-1/2 mb-4 px-2">
            <label htmlFor="from_name" className="block mb-1 text-sm font-Bold text-grey3">
              Name
            </label>
            <input
              required
              id="from_name"
              name="from_name"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-[9px]"
              type="text"
            />
          </div>
          <div className="w-full sm:w-1/2 mb-4 px-2">
            <label htmlFor="user_email" className="block mb-1 text-sm font-Bold text-grey3">
              Email
            </label>
            <input
              required
              id="user_email"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-[9px]"
              name="user_email"
              type="email"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row w-full items-end">
          <div className="w-full mb-4 px-2">
            <HolidayHome />
          </div>
        </div>

        <div className="flex mb-4">
          <div className="w-1/2 px-2">
            <Adults />
          </div>
          <div className="w-1/2 px-2">
            <Children />
          </div>
        </div>
        {guestError ? (
          <p role="alert" className="mb-3 px-2 text-sm text-red-700">
            {guestError}
          </p>
        ) : null}

        <DataRangeComponent dateErrors={dateErrors} onStayChange={onStayChange} />

        <div className="flex w-full mb-4 px-2 ">
          <div className="w-full">
            <label htmlFor="message" className="block mb-1 text-sm font-Bold text-grey3">
              Inquiry
            </label>
            <textarea
              id="message"
              className="bg-white w-full border border-gray-300 rounded-md px-3 py-2"
              rows={5}
              name="message"
              required
            />
          </div>
        </div>

        <p className="text-xs mb-4 text-grey3">
          The content of this form will be sent directly to the e-mail address
          of the owner of accommodation and is used exclusively for sending
          inquiries about booking of listed property.
        </p>

        <div className="px-4">
          <button
            type="submit"
            className={`${
              messageSent ? "bg-[#EDF7ED] hover:bg-[#EDF7ED] text-green-700" : "!bg-yellow hover:bg-yellow text-white"
            } w-full tracking-widest text-base font-Bold py-3 rounded-md flex items-center justify-center gap-2`}
          >
            {messageSent ? (
              <span>Successfully sent</span>
            ) : (
              <>
                Send Inquiry
                <IoIosSend className="text-2xl" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ContactForm;
