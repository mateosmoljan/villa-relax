"use client";
import { useState, useRef, useEffect, useMemo } from "react";
import { FaCalendarAlt } from "react-icons/fa";
import dynamic from "next/dynamic";
import type { RangeFocus } from "react-date-range";
import {
  fullyBookedDayKeys,
  isBeforeMinimumDeparture,
  isFullyBookedDay,
} from "@/lib/stayRules";

interface CustomRange {
  startDate: Date | undefined;
  endDate: Date | undefined;
  key: string | undefined;
}

export type StaySelection = {
  arrival: Date | null;
  departure: Date | null;
  touched: boolean;
};

const DateRangeCalendar = dynamic(() => import("./DateRangeCalendar"), {
  ssr: false,
});

type Props = {
  dateErrors?: string[];
  onStayChange?: (stay: StaySelection) => void;
};

function DataRangeComponent({ dateErrors = [], onStayChange }: Props) {
  const dateRangeRef = useRef<HTMLDivElement>(null);
  const [activeDateRange, setActiveDateRange] = useState<boolean>(false);
  const [activateDate, setActivateDate] = useState<boolean>(false);
  const [focusedRange, setFocusedRange] = useState<RangeFocus>([0, 0]);
  const [state, setState] = useState<CustomRange[]>([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);
  const [arrivalDate, setArrivalDate] = useState<string>("");
  const [departureDate, setDepartureDate] = useState<string>("");

  const [calendarWidth, setCalendarWidth] = useState<string>("vertical");
  const bookedDays = useMemo(() => fullyBookedDayKeys(), []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dateRangeRef.current &&
        !dateRangeRef.current.contains(event.target as Node)
      ) {
        setActiveDateRange(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dateRangeRef]);

  useEffect(() => {
    if (state[0].startDate) {
      const formattedArrivalDate = formatDate(state[0].startDate);
      setArrivalDate(formattedArrivalDate);
    }
    if (state[0].endDate) {
      const formattedDepartureDate = formatDate(state[0].endDate);
      setDepartureDate(formattedDepartureDate);
    }
  }, [state]);

  useEffect(() => {
    onStayChange?.({
      arrival: state[0].startDate ?? null,
      departure: state[0].endDate ?? null,
      touched: activateDate,
    });
  }, [state, activateDate, onStayChange]);

  const formatDate = (date: Date): string => {
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  useEffect(() => {
    const width = window.innerWidth;
    if (width > 640) {
      setCalendarWidth("horizontal");
    } else {
      setCalendarWidth("vertical");
    }
  }, []);

  useEffect(() => {
    if (
      state[0].startDate &&
      state[0].endDate &&
      state[0].startDate.getTime() !== state[0].endDate.getTime()
    ) {
      setActiveDateRange(false);
    }
  }, [state]);

  const openArrival = () => {
    setFocusedRange([0, 0]);
    setActiveDateRange(true);
    setActivateDate(true);
  };

  const openDeparture = () => {
    setFocusedRange([0, 1]);
    setActiveDateRange(true);
    setActivateDate(true);
  };

  const disabledDay = (date: Date) => {
    if (isFullyBookedDay(date, bookedDays)) return true;

    const arrival = state[0].startDate;
    if (focusedRange[1] === 1 && arrival) {
      return isBeforeMinimumDeparture(date, arrival);
    }

    return false;
  };

  return (
    <div className="w-full px-2">
      <div className="flex flex-row w-full gap-4">
        <button
          type="button"
          className="text-grey3 border-solid border-2 bg-white font-Bold font-poppins mb-4 rounded-md justify-between items-center flex w-full py-[8.5px] px-[14px]"
          onClick={openArrival}
        >
          {activateDate ? (
            arrivalDate
          ) : (
            <span>
              Arrival*
            </span>
          )}
          <FaCalendarAlt />
        </button>
        <button
          type="button"
          className="text-grey3 border-solid border-2  bg-white font-Bold font-poppins mb-4 rounded-md justify-between items-center flex w-full py-[8.5px] px-[14px]"
          onClick={openDeparture}
        >
          <span>
            {activateDate
              ? departureDate
              : "Departure*"}
          </span>
          <FaCalendarAlt />
        </button>
      </div>
      {dateErrors.map((message) => (
        <p key={message} role="alert" className="mb-3 text-sm text-red-700">
          {message}
        </p>
      ))}
      {activeDateRange && (
        <div
          ref={dateRangeRef}
          className="absolute border-solid border-2 border-grey3 z-20"
        >
          <div>
            <DateRangeCalendar
              state={state}
              setState={setState}
              calendarWidth={calendarWidth}
              disabledDay={disabledDay}
              focusedRange={focusedRange}
              onRangeFocusChange={setFocusedRange}
            />
          </div>
        </div>
      )}
      <div>
        <input type="hidden" required name="arrivalDate" value={arrivalDate} />
        <input
          type="hidden"
          required
          name="departureDate"
          value={departureDate}
        />
      </div>
    </div>
  );
}

export default DataRangeComponent;
