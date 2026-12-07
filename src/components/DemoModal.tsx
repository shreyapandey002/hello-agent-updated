import React, { useEffect, useRef, useState } from 'react';
import { Field } from '../website/approvedSite';
import { X, Calendar, CheckCircle2, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}
const timePickerPeriods = ['AM', 'PM'];
const timePickerItemHeight = 44;
const allowedTimeMinutes = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'));
const timePickerMinutes = allowedTimeMinutes;

const isWithinBookingWindow = (hour24: number, minute: string) => {
  if (!allowedTimeMinutes.includes(minute)) {
    return false;
  }

  if (hour24 < 9 || hour24 > 22) {
    return false;
  }

  if (hour24 === 22 && minute !== '00') {
    return false;
  }

  return true;
};

const getAllowedHourOptions = (period: 'AM' | 'PM') => {
  const baseHours = period === 'AM'
    ? ['09', '10', '11', '12']
    : ['12', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];

  return baseHours;
};

const getAllowedMinuteOptions = (hour: string, period: 'AM' | 'PM') => {
  const hourNumber = Number(hour);
  const normalizedHour = period === 'PM'
    ? hourNumber === 12 ? 12 : hourNumber + 12
    : hourNumber === 12 ? 0 : hourNumber;

  if (normalizedHour === 22) {
    return ['00'];
  }

  return allowedTimeMinutes;
};

const normalizePickerTime = (value: string) => {
  const trimmedValue = value.trim();

  const twentyFourHourMatch = trimmedValue.match(/^(\d{1,2}):(\d{2})$/);
  if (twentyFourHourMatch) {
    const hour = Number(twentyFourHourMatch[1]);
    const minute = twentyFourHourMatch[2];

    if (hour < 0 || hour > 23 || !isWithinBookingWindow(hour, minute)) {
      return null;
    }

    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return {
      hour: String(displayHour).padStart(2, '0'),
      minute,
      period,
    };
  }

  const twelveHourMatch = trimmedValue.match(/^(\d{1,2}):(\d{2})\s*([AP]M)$/i);
  if (twelveHourMatch) {
    const hour = Number(twelveHourMatch[1]);
    const minute = twelveHourMatch[2];
    const period = twelveHourMatch[3].toUpperCase() as 'AM' | 'PM';

    if (hour < 1 || hour > 12 || !allowedTimeMinutes.includes(minute)) {
      return null;
    }

    const normalizedHour = period === 'PM' ? (hour === 12 ? 12 : hour + 12) : (hour === 12 ? 0 : hour);
    const displayHour = normalizedHour % 12 || 12;

    if (!isWithinBookingWindow(normalizedHour, minute)) {
      return null;
    }

    return {
      hour: String(displayHour).padStart(2, '0'),
      minute,
      period: normalizedHour >= 12 ? 'PM' : 'AM',
    };
  }

  return null;
};

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toTwentyFourHourTime = (hour: string, minute: string, period: string) => {
  const hourNumber = Number(hour);
  const adjustedHour = period === 'PM'
    ? hourNumber === 12 ? 12 : hourNumber + 12
    : hourNumber === 12 ? 0 : hourNumber;

  return `${String(adjustedHour).padStart(2, '0')}:${minute}`;
};

const parseTwentyFourHourTime = (value: string) => {
  const [hour = '09', minute = '00'] = value.split(':');
  const hourNumber = Number(hour);
  const period = hourNumber >= 12 ? 'PM' : 'AM';
  const displayHour = hourNumber % 12 || 12;

  return {
    hour: String(displayHour).padStart(2, '0'),
    minute: allowedTimeMinutes.includes(minute) ? minute : '00',
    period,
  };
};

const formatDisplayTime = (value: string) => {
  if (!value) return 'Select Time';

  const { hour, minute, period } = parseTwentyFourHourTime(value);
  return `${hour}:${minute} ${period}`;
};

const formatDisplayDate = (value: string) => {
  if (!value) return 'Select a consultation date';

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatFullDateDisplay = (value: string) => {
  if (!value) return 'Select a consultation date';

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const parseDateValue = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const getCalendarDays = (month: Date) => {
  const year = month.getFullYear();
  const currentMonth = month.getMonth();
  const firstDayOfMonth = new Date(year, currentMonth, 1);
  const daysInMonth = new Date(year, currentMonth + 1, 0).getDate();
  const startDay = firstDayOfMonth.getDay();
  const cells: Array<{ value: string; isCurrentMonth: boolean; isDisabled: boolean }> = [];

  for (let index = 0; index < 42; index += 1) {
    const dayOffset = index - startDay + 1;
    const date = new Date(year, currentMonth, dayOffset);
    const dateValue = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const isCurrentMonth = date.getMonth() === currentMonth;
    const isDisabled = date < parseDateValue(getTodayDateString());

    cells.push({ value: dateValue, isCurrentMonth, isDisabled });
  }

  return cells;
};

const isValidPickerTime = (value: string) => {
  const normalizedTime = normalizePickerTime(value);
  if (!normalizedTime) return false;

  const hour = Number(normalizedTime.hour);
  const minute = normalizedTime.minute;
  const period = normalizedTime.period;
  const normalizedHour = period === 'PM'
    ? hour === 12 ? 12 : hour + 12
    : hour === 12 ? 0 : hour;

  return isWithinBookingWindow(normalizedHour, minute);
};

const extractErrorMessage = (body: string, fallback: string) => {
  if (!body) return fallback;

  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;

    for (const key of ['message', 'error', 'detail', 'details']) {
      const value = parsed[key];
      if (typeof value === 'string' && value.trim()) {
        return value;
      }
    }
  } catch {
    // Ignore parse errors and fall back to the provided fallback message.
  }

  return fallback;
};

export default function DemoModal({ isOpen, onClose }: DemoModalProps) {
  const todayDate = getTodayDateString();

  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    workflow: 'Operations',
    volume: 'Under 500 emails a month',
    consultationDate: '',
    consultationTime: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [bookingOutcome, setBookingOutcome] = useState<'idle' | 'success' | 'error'>('idle');
  const [draftTime, setDraftTime] = useState({
    hour: '09',
    minute: '00',
    period: 'AM',
  });
  const timePickerRef = useRef<HTMLDivElement>(null);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const hourWheelRef = useRef<HTMLDivElement>(null);
  const minuteWheelRef = useRef<HTMLDivElement>(null);
  const periodWheelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isTimePickerOpen && !isDatePickerOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!timePickerRef.current?.contains(event.target as Node) && !datePickerRef.current?.contains(event.target as Node)) {
        setIsTimePickerOpen(false);
        setIsDatePickerOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isTimePickerOpen, isDatePickerOpen]);

  useEffect(() => {
    if (!isTimePickerOpen) return;

    requestAnimationFrame(() => {
      scrollWheelToValue(hourWheelRef.current, getAllowedHourOptions(draftTime.period as 'AM' | 'PM'), draftTime.hour);
      scrollWheelToValue(minuteWheelRef.current, getAllowedMinuteOptions(draftTime.hour, draftTime.period as 'AM' | 'PM'), draftTime.minute);
      scrollWheelToValue(periodWheelRef.current, timePickerPeriods, draftTime.period);
    });
  }, [draftTime.hour, draftTime.minute, draftTime.period, isTimePickerOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setSubmitError('');
    setSubmitMessage('');
    setBookingOutcome('idle');

    if (formData.consultationDate < todayDate) {
      setSubmitError('Please choose a consultation date today or later.');
      return;
    }

    if (!isValidPickerTime(formData.consultationTime)) {
      setSubmitError('Please choose a consultation time.');
      return;
    }

    const bookingApiUrl = import.meta.env.VITE_BOOKING_API_URL;

    if (!bookingApiUrl) {
      setSubmitError('Booking is not configured yet. Please add VITE_BOOKING_API_URL.');
      return;
    }

    const payload = {
      full_name: formData.name,
      work_email: formData.email,
      company_name: formData.company,
      primary_email_workflow: formData.workflow,
      monthly_email_volume: formData.volume,
      use_case: formData.notes,
      consultation_date: formData.consultationDate,
      consultation_time: formData.consultationTime,
    };

    try {
      setIsSubmitting(true);

      const response = await fetch(bookingApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();
      console.log('Booking response status', response.status);
      console.log('Booking response body', responseText);

      if (!response.ok) {
        const errorMessage = extractErrorMessage(responseText, response.statusText || 'Please try again.');
        setBookingOutcome('error');
        setSubmitError(errorMessage);
        setStep(2);
        return;
      }

      setBookingOutcome('success');
      setSubmitMessage('Please check your email.');
      setStep(2);
    } catch (error) {
      setBookingOutcome('error');
      setSubmitError(error instanceof Error ? error.message : 'Please try again.');
      setStep(2);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setFormData({
      name: '',
      email: '',
      company: '',
      workflow: 'Operations',
      volume: 'Under 500 emails a month',
      consultationDate: '',
      consultationTime: '',
      notes: ''
    });
    setSubmitMessage('');
    setSubmitError('');
    setBookingOutcome('idle');
    setIsTimePickerOpen(false);
    setIsDatePickerOpen(false);
    setDraftTime({
      hour: '09',
      minute: '00',
      period: 'AM',
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const openTimePicker = () => {
    setDraftTime(formData.consultationTime ? parseTwentyFourHourTime(formData.consultationTime) : {
      hour: '09',
      minute: '00',
      period: 'AM',
    });
    setIsTimePickerOpen(true);
    setIsDatePickerOpen(false);
  };

  const openDatePicker = () => {
    const initialDate = formData.consultationDate
      ? parseDateValue(formData.consultationDate)
      : parseDateValue(todayDate);

    setCalendarMonth(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
    setIsDatePickerOpen(true);
    setIsTimePickerOpen(false);
  };

  const saveTimePicker = () => {
    const period = draftTime.period as 'AM' | 'PM';
    const nextHourOptions = getAllowedHourOptions(period);
    const validHour = nextHourOptions.includes(draftTime.hour) ? draftTime.hour : nextHourOptions[0];
    const validMinuteOptions = getAllowedMinuteOptions(validHour, period);
    const validMinute = validMinuteOptions.includes(draftTime.minute) ? draftTime.minute : validMinuteOptions[0];
    const selectedTime = toTwentyFourHourTime(validHour, validMinute, period);

    if (!isValidPickerTime(selectedTime)) {
      const fallbackHour = period === 'AM' ? '09' : '12';
      const fallbackTime = toTwentyFourHourTime(fallbackHour, '00', period);

      setFormData({
        ...formData,
        consultationTime: fallbackTime,
      });
      setDraftTime({
        ...draftTime,
        hour: fallbackHour,
        minute: '00',
      });
      setIsTimePickerOpen(false);
      return;
    }

    setFormData({
      ...formData,
      consultationTime: selectedTime,
    });
    setDraftTime({
      ...draftTime,
      hour: validHour,
      minute: validMinute,
    });
    setIsTimePickerOpen(false);
  };

  const selectDate = (value: string) => {
    if (value < todayDate) return;

    setFormData({
      ...formData,
      consultationDate: value,
    });
    setIsDatePickerOpen(false);
  };

  const changeCalendarMonth = (direction: -1 | 1) => {
    setCalendarMonth((currentMonth) => new Date(currentMonth.getFullYear(), currentMonth.getMonth() + direction, 1));
  };

  const scrollWheelToValue = (element: HTMLDivElement | null, values: string[], value: string) => {
    if (!element) return;

    const index = Math.max(values.indexOf(value), 0);
    element.scrollTo({
      top: index * timePickerItemHeight,
      behavior: 'auto',
    });
  };

  const handleWheelScroll = (
    element: HTMLDivElement | null,
    values: string[],
    field: 'hour' | 'minute' | 'period',
  ) => {
    if (!element) return;

    const selectedIndex = Math.min(
      values.length - 1,
      Math.max(0, Math.round(element.scrollTop / timePickerItemHeight)),
    );

    const selectedValue = values[selectedIndex];

    if (draftTime[field] !== selectedValue) {
      setDraftTime((currentDraft) => {
        if (field === 'period') {
          const nextPeriod = selectedValue as 'AM' | 'PM';
          const nextHourOptions = getAllowedHourOptions(nextPeriod);
          const nextHour = nextHourOptions.includes(currentDraft.hour) ? currentDraft.hour : nextHourOptions[0];
          const nextMinuteOptions = getAllowedMinuteOptions(nextHour, nextPeriod);
          const nextMinute = nextMinuteOptions.includes(currentDraft.minute) ? currentDraft.minute : nextMinuteOptions[0];

          return {
            ...currentDraft,
            period: nextPeriod,
            hour: nextHour,
            minute: nextMinute,
          };
        }

        if (field === 'hour') {
          const nextHour = selectedValue;
          const nextMinuteOptions = getAllowedMinuteOptions(nextHour, currentDraft.period as 'AM' | 'PM');
          const nextMinute = nextMinuteOptions.includes(currentDraft.minute) ? currentDraft.minute : nextMinuteOptions[0];

          return {
            ...currentDraft,
            hour: nextHour,
            minute: nextMinute,
          };
        }

        if (field === 'minute') {
          const nextMinuteOptions = getAllowedMinuteOptions(currentDraft.hour, currentDraft.period as 'AM' | 'PM');
          const nextMinute = nextMinuteOptions.includes(selectedValue) ? selectedValue : nextMinuteOptions[0];

          return {
            ...currentDraft,
            minute: nextMinute,
          };
        }

        return currentDraft;
      });
    }
  };

  const selectWheelValue = (
    element: HTMLDivElement | null,
    values: string[],
    field: 'hour' | 'minute' | 'period',
    value: string,
  ) => {
    setDraftTime((currentDraft) => {
      if (field === 'hour') {
        const nextHour = value;
        const nextMinuteOptions = getAllowedMinuteOptions(nextHour, currentDraft.period as 'AM' | 'PM');
        const nextMinute = nextMinuteOptions.includes(currentDraft.minute) ? currentDraft.minute : nextMinuteOptions[0];

        return {
          ...currentDraft,
          hour: nextHour,
          minute: nextMinute,
        };
      }

      if (field === 'period') {
        const nextPeriod = value as 'AM' | 'PM';
        const nextHourOptions = getAllowedHourOptions(nextPeriod);
        const nextHour = nextHourOptions.includes(currentDraft.hour) ? currentDraft.hour : nextHourOptions[0];
        const nextMinuteOptions = getAllowedMinuteOptions(nextHour, nextPeriod);
        const nextMinute = nextMinuteOptions.includes(currentDraft.minute) ? currentDraft.minute : nextMinuteOptions[0];

        return {
          ...currentDraft,
          period: nextPeriod,
          hour: nextHour,
          minute: nextMinute,
        };
      }

      return {
        ...currentDraft,
        [field]: value,
      };
    });
    scrollWheelToValue(element, values, value);
  };

  const getWheelOptionClassName = (isSelected: boolean, distance: number) => {
    const opacityClass = distance === 0
      ? 'opacity-100'
      : distance === 1
        ? 'opacity-70'
        : distance === 2
          ? 'opacity-45'
          : 'opacity-25';

    return `flex h-11 w-full shrink-0 snap-center items-center justify-center rounded-(--radius-md) border text-sm font-semibold transition-all ${
      isSelected
        ? 'border-[color:var(--action)] bg-[color:var(--routed-tint)] text-[color:var(--routed)] '
        : `border-transparent text-[color:var(--ink-muted)] ${opacityClass} hover:text-[color:var(--action)]`
    }`;
  };

  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;
    const controls = (): HTMLElement[] => Array.from<HTMLElement>(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]') ?? []);
    document.body.style.overflow = 'hidden';
    controls()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose();
      if (event.key !== 'Tab') return;
      const items = controls();
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1)?.focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0]?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) handleClose();
    }}>
      <div className="modal__panel" role="dialog" aria-modal="true" aria-labelledby="demo-title" ref={dialogRef}>
        <button type="button" className="icon-btn modal__close" onClick={handleClose} aria-label="Close">
          <X size={20} />
        </button>
        {step === 1 ? (
          <>
            <h2 id="demo-title" className="display-m">Book a demo</h2>
            <p className="modal__lead">Tell us the workflow you'd hand to an agent first. We'll show it running on your kind of email.</p>
            <form className="form" onSubmit={handleSubmit}>
              <div className="form__grid">
                <Field label="Full name"><input required value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} autoComplete="name" placeholder="Full name" /></Field>
                <Field label="Work email"><input required type="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} autoComplete="email" placeholder="you@company.com" /></Field>
                <Field label="Company"><input required value={formData.company} onChange={(event) => setFormData({ ...formData, company: event.target.value })} autoComplete="organization" placeholder="Acme Logistics" /></Field>
                <Field label="First workflow">
                  <select value={formData.workflow} onChange={(event) => setFormData({ ...formData, workflow: event.target.value })}>
                    <option value="Operations">Operations and logistics</option>
                    <option value="Finance">Finance and invoices</option>
                    <option value="Sales">Sales and leads</option>
                    <option value="Support">Customer support</option>
                    <option value="HR">HR and hiring</option>
                    <option value="Other">Something else</option>
                  </select>
                </Field>
                <Field label="Monthly email volume" wide>
                  <select value={formData.volume} onChange={(event) => setFormData({ ...formData, volume: event.target.value })}>
                    {['Under 500 emails a month', '500 to 2,500', '2,500 to 10,000', 'More than 10,000'].map((volume) => <option key={volume}>{volume}</option>)}
                  </select>
                </Field>
                <div ref={datePickerRef} className="ha-field">
                  <label htmlFor="consultation-date-trigger" className="ha-field__label">Consultation Date</label>
                  <div className="relative">
                    <button
                      id="consultation-date-trigger"
                      type="button"
                      onClick={openDatePicker}
                      aria-expanded={isDatePickerOpen}
                      className="ha-input approved-picker"
                    >
                      <span className={formData.consultationDate ? '' : 'text-[color:var(--ink-muted)]'}>
                        {formatDisplayDate(formData.consultationDate)}
                      </span>
                      <Calendar className="h-4 w-4 text-[color:var(--action)]" />
                    </button>

                    {isDatePickerOpen && (
                      <div className="approved-picker-popover absolute left-0 right-0 top-full z-50 mt-(--space-2) box-border w-full max-w-[calc(100vw-2rem)] rounded-(--radius-md) border p-(--space-3) sm:p-(--space-4) border-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => changeCalendarMonth(-1)}
                            className="rounded-(--radius-sm) p-(--space-2) transition-colors hover:bg-[color:var(--surface-raised)]"
                            aria-label="Previous month"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <div className="text-sm font-semibold">
                            {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                          </div>
                          <button
                            type="button"
                            onClick={() => changeCalendarMonth(1)}
                            className="rounded-(--radius-sm) p-(--space-2) transition-colors hover:bg-[color:var(--surface-raised)]"
                            aria-label="Next month"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-(--space-3) grid grid-cols-7 gap-(--space-1) text-center text-[10px] font-mono font-semibold text-[color:var(--ink-muted)]">
                          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
                            <span key={day}>{day}</span>
                          ))}
                        </div>

                        <div className="mt-2 grid grid-cols-7 gap-1">
                          {getCalendarDays(calendarMonth).map((day) => {
                            const isSelected = day.value === formData.consultationDate;
                            const isDisabled = day.isDisabled || !day.isCurrentMonth;

                            return (
                              <button
                                key={day.value}
                                type="button"
                                disabled={isDisabled}
                                onClick={() => selectDate(day.value)}
                                className={`h-9 rounded-(--radius-sm) text-sm font-medium transition-all ${
                                  isSelected
                                    ? 'bg-[color:var(--action)] text-[color:var(--on-action)]'
                                    : 'text-[color:var(--ink)] hover:bg-[color:var(--surface-raised)]'
                                } ${isDisabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
                              >
                                {parseDateValue(day.value).getDate()}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="ha-field">
                  <label htmlFor="consultation-time-trigger" className="ha-field__label">Consultation Time</label>
                  <div ref={timePickerRef} className="relative">
                    <button
                      id="consultation-time-trigger"
                      type="button"
                      onClick={openTimePicker}
                      aria-expanded={isTimePickerOpen}
                      className="ha-input approved-picker"
                    >
                      <span className={formData.consultationTime ? '' : 'text-[color:var(--ink-muted)]'}>
                        {formatDisplayTime(formData.consultationTime)}
                      </span>
                    </button>

                    {isTimePickerOpen && (
                      <div className="approved-picker-popover absolute left-0 right-0 bottom-full z-30 mb-(--space-2) box-border w-full max-w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-(--radius-lg) border p-(--space-4) sm:left-auto sm:right-0 sm:w-[min(360px,calc(100vw-2rem))] sm:p-(--space-5) border-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">
                        <div className="mb-(--space-3) text-center text-lg font-semibold text-[color:var(--ink)]">
                          Select time
                        </div>

                        <div className="grid grid-cols-3 gap-(--space-2) px-(--space-1) pb-(--space-2) text-center text-[10px] font-mono font-bold text-[color:var(--ink-muted)]">
                          <span>Hour</span>
                          <span>Minute</span>
                          <span>AM/PM</span>
                        </div>

                        <div className="relative">
                          <div className="pointer-events-none absolute left-0 right-0 top-1/2 z-0 h-11 -translate-y-1/2 rounded-(--radius-md) border border-[color:var(--action)] bg-[color:var(--routed-tint)]" />

                          <div className="relative z-10 grid grid-cols-3 gap-2">
                            <div
                              ref={hourWheelRef}
                              onScroll={() => handleWheelScroll(hourWheelRef.current, getAllowedHourOptions(draftTime.period as 'AM' | 'PM'), 'hour')}
                              className="time-wheel-scroll min-w-0 h-[176px] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-(--radius-md) px-(--space-1) py-[66px] bg-[color:var(--surface-raised)]"
                            >
                              {getAllowedHourOptions(draftTime.period as 'AM' | 'PM').map((hour, index) => {
                                const selectedIndex = getAllowedHourOptions(draftTime.period as 'AM' | 'PM').indexOf(draftTime.hour);
                                return (
                                  <button
                                    key={hour}
                                    type="button"
                                    onClick={() => selectWheelValue(hourWheelRef.current, getAllowedHourOptions(draftTime.period as 'AM' | 'PM'), 'hour', hour)}
                                    className={getWheelOptionClassName(draftTime.hour === hour, Math.abs(index - selectedIndex))}
                                  >
                                    {hour}
                                  </button>
                                );
                              })}
                            </div>

                            <div
                              ref={minuteWheelRef}
                              onScroll={() => handleWheelScroll(minuteWheelRef.current, getAllowedMinuteOptions(draftTime.hour, draftTime.period as 'AM' | 'PM'), 'minute')}
                              className="time-wheel-scroll min-w-0 h-[176px] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-(--radius-md) px-(--space-1) py-[66px] bg-[color:var(--surface-raised)]"
                            >
                              {getAllowedMinuteOptions(draftTime.hour, draftTime.period as 'AM' | 'PM').map((minute, index) => {
                                const selectedIndex = getAllowedMinuteOptions(draftTime.hour, draftTime.period as 'AM' | 'PM').indexOf(draftTime.minute);
                                return (
                                  <button
                                    key={minute}
                                    type="button"
                                    onClick={() => selectWheelValue(minuteWheelRef.current, getAllowedMinuteOptions(draftTime.hour, draftTime.period as 'AM' | 'PM'), 'minute', minute)}
                                    className={getWheelOptionClassName(draftTime.minute === minute, Math.abs(index - selectedIndex))}
                                  >
                                    {minute}
                                  </button>
                                );
                              })}
                            </div>

                            <div
                              ref={periodWheelRef}
                              onScroll={() => handleWheelScroll(periodWheelRef.current, timePickerPeriods, 'period')}
                              className="time-wheel-scroll min-w-0 h-[176px] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-(--radius-md) px-(--space-1) py-[66px] bg-[color:var(--surface-raised)]"
                            >
                              {timePickerPeriods.map((period, index) => {
                                const selectedIndex = timePickerPeriods.indexOf(draftTime.period);
                                return (
                                  <button
                                    key={period}
                                    type="button"
                                    onClick={() => selectWheelValue(periodWheelRef.current, timePickerPeriods, 'period', period)}
                                    className={getWheelOptionClassName(draftTime.period === period, Math.abs(index - selectedIndex))}
                                  >
                                    {period}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                        </div>

                        <div className="mt-(--space-4) flex items-center justify-end gap-(--space-2) border-t pt-(--space-3) border-[color:var(--line)]">
                          <button
                            type="button"
                            onClick={() => setIsTimePickerOpen(false)}
                            className="rounded-(--radius-sm) border px-(--space-4) py-(--space-2) text-xs font-semibold transition-colors cursor-pointer border-[color:var(--line)] text-[color:var(--ink-muted)] hover:bg-[color:var(--surface-raised)] hover:text-[color:var(--ink)]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={saveTimePicker}
                            className="rounded-(--radius-sm) bg-[color:var(--action)] px-(--space-4) py-(--space-2) text-xs font-bold text-[color:var(--on-action)] transition-colors hover:bg-[color:color-mix(in_srgb,var(--action)_90%,var(--on-action))] cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <Field label="What should the agent do? (optional)" wide>
                  <textarea rows={3} value={formData.notes} onChange={(event) => setFormData({ ...formData, notes: event.target.value })} placeholder="e.g. Read vendor invoices, check them against the PO, and update the ERP." />
                </Field>
              </div>
              {submitError && <p className="ha-field__error" role="alert">{submitError}</p>}
              <button type="submit" className="ha-btn ha-btn--primary ha-btn--lg form__submit" disabled={isSubmitting}>{isSubmitting ? 'Booking consultation...' : 'Request a demo'}</button>
            </form>
          </>
        ) : (
          <div className="modal__done">
            {bookingOutcome === 'success' && <div className="modal__done-mark"><CheckCircle2 size={28} /></div>}
            <h2 id="demo-title" className="display-m">{bookingOutcome === 'success' ? 'Booking Confirmed' : 'Something went wrong'}</h2>
            <p role={bookingOutcome === 'error' ? 'alert' : undefined}>{bookingOutcome === 'success' ? 'Please check your email.' : submitError || 'Please try again.'}</p>
            {bookingOutcome === 'error' && <button type="button" className="ha-btn ha-btn--primary" onClick={() => { setBookingOutcome('idle'); setSubmitError(''); setStep(1); }}>Try Again</button>}
            <button type="button" className="ha-btn ha-btn--secondary" onClick={handleClose}>Return to Product Page</button>
          </div>
        )}
      </div>
    </div>
  );
}
