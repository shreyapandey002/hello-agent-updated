import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, Calendar, CheckCircle2, ArrowRight, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';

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
    volume: '100 - 500 emails/month',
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
      volume: '100 - 500 emails/month',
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

  const reduceMotion = useReducedMotion();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div id="demo-modal-container" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
        {/* Backdrop */}
        <motion.div
          id="demo-modal-backdrop"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          onClick={handleClose}
          className="site-modal-backdrop fixed inset-0"
        />

        {/* Modal Window */}
        <motion.div
          id="demo-modal-window" role="dialog" aria-modal="true" aria-label="Book a demo"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.95, y: 15 }}
          className="site-overlay relative mx-(--space-4) box-border w-[calc(100%-2rem)] max-w-xl max-h-[calc(100vh-40px)] overflow-y-auto rounded-(--radius-md) border p-(--space-5) transition-colors duration-150 z-10 sm:p-10 bg-[color:var(--surface-raised)] border-[color:var(--line)] text-[color:var(--ink)]"
        >
          {/* Close button */}
          <button
            id="close-modal-btn"
            onClick={handleClose}
            className="absolute top-4 right-4 transition-colors cursor-pointer text-[color:var(--ink-muted)] hover:text-[color:var(--ink)]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>

          {step === 1 ? (
            <form id="demo-booking-form" onSubmit={handleSubmit} className="space-y-5">
              <div id="demo-modal-header" className="space-y-1.5">
                <h3 className="font-display text-2xl font-bold tracking-tight text-[color:var(--ink)]">
                  Book a Hello Agent demo
                </h3>
                <p className="max-w-full break-words text-xs leading-relaxed sm:text-sm text-[color:var(--ink-muted)]">
                  Let us show you how to automate your specific email-heavy workflows with absolute precision.
                </p>
              </div>

              <div id="demo-form-fields" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="name-input" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Full Name</label>
                  <input
                    id="name-input"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Aditi Jha"
                    className="box-border w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-sm transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] placeholder-slate-650 focus:border-[color:var(--action)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="email-input" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Work Email</label>
                  <input
                    id="email-input"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@company.com"
                    className="box-border w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-sm transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] placeholder-slate-650 focus:border-[color:var(--action)]"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="company-input" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Company Name</label>
                  <input
                    id="company-input"
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Acme Logistics or Global Corp"
                    className="box-border w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-sm transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] placeholder-slate-650 focus:border-[color:var(--action)]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="workflow-select" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Primary Email Workflow</label>
                    <select
                      id="workflow-select"
                      value={formData.workflow}
                      onChange={(e) => setFormData({ ...formData, workflow: e.target.value })}
                      className="box-border w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-sm transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] focus:border-[color:var(--action)]"
                    >
                      <option value="Operations">Operations / Logistics</option>
                      <option value="Support">Customer Support</option>
                      <option value="Sales">Sales Vetting & Leads</option>
                      <option value="Finance">Finance / Invoices</option>
                      <option value="HR">HR / Candidate Review</option>
                      <option value="Other">Other Custom Workflow</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="volume-select" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Monthly Email Volume</label>
                    <select
                      id="volume-select"
                      value={formData.volume}
                      onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                      className="box-border w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-sm transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] focus:border-[color:var(--action)]"
                    >
                      <option value="Under 100">Under 100 emails/month</option>
                      <option value="100 - 500">100 - 500 emails/month</option>
                      <option value="500 - 2,500">500 - 2,500 emails/month</option>
                      <option value="Over 2,500">Over 2,500 emails/month</option>
                    </select>
                  </div>
                </div>

                <div ref={datePickerRef} className="space-y-1.5">
                  <label htmlFor="consultation-date-trigger" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Consultation Date</label>
                  <div className="relative">
                    <button
                      id="consultation-date-trigger"
                      type="button"
                      onClick={openDatePicker}
                      aria-expanded={isDatePickerOpen}
                      className="box-border flex w-full items-center justify-between rounded-(--radius-sm) border px-(--space-3) py-2.5 text-left text-sm font-medium transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] focus:border-[color:var(--action)]"
                    >
                      <span className={formData.consultationDate ? '' : 'text-[color:var(--ink-muted)]'}>
                        {formatDisplayDate(formData.consultationDate)}
                      </span>
                      <Calendar className="h-4 w-4 text-[color:var(--action)]" />
                    </button>

                    {isDatePickerOpen && (
                      <div className="site-overlay absolute left-0 right-0 top-full z-50 mt-(--space-2) box-border w-full max-w-[calc(100vw-2rem)] rounded-(--radius-md) border p-(--space-3) sm:p-(--space-4) border-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">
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

                <div className="space-y-1.5">
                  <label htmlFor="consultation-time-trigger" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Consultation Time</label>
                  <div ref={timePickerRef} className="relative">
                    <button
                      id="consultation-time-trigger"
                      type="button"
                      onClick={openTimePicker}
                      aria-expanded={isTimePickerOpen}
                      className="box-border w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-left text-sm transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] focus:border-[color:var(--action)]"
                    >
                      <span className={formData.consultationTime ? '' : 'text-[color:var(--ink-muted)]'}>
                        {formatDisplayTime(formData.consultationTime)}
                      </span>
                    </button>

                    {isTimePickerOpen && (
                      <div className="site-overlay absolute left-0 right-0 bottom-full z-30 mb-(--space-2) box-border w-full max-w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-(--radius-lg) border p-(--space-4) sm:left-auto sm:right-0 sm:w-[min(360px,calc(100vw-2rem))] sm:p-(--space-5) border-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)]">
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

                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="notes-textarea" className="text-xs font-bold font-mono text-[color:var(--ink-muted)]">Describe your use case (optional)</label>
                  <textarea
                    id="notes-textarea"
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. We want an agent to read incoming vendor invoices, verify totals, and update the ERP status."
                    className="box-border w-full rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-sm resize-none transition-colors duration-150 border-[color:var(--line)] bg-[color:var(--surface-100)] text-[color:var(--ink)] placeholder-slate-650 focus:border-[color:var(--action)]"
                  />
                </div>
              </div>

              <div id="demo-modal-footer" className="pt-2 flex flex-col gap-3">
                {submitError && (
                  <div className="rounded-(--radius-sm) border px-(--space-3) py-(--space-2) text-xs leading-normal border-[color:var(--blocked)] bg-[color:var(--blocked-tint)] text-[color:var(--blocked)]">
                    {submitError}
                  </div>
                )}

                <button
                  id="submit-booking-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="ha-btn ha-btn--primary w-full"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-(--radius-full) border-2 border-[color:var(--line)] border-t-transparent" />
                      <span>Booking consultation...</span>
                    </>
                  ) : (
                    <>
                      <span>Schedule Consultation</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-center text-[10px] sm:text-xs text-[color:var(--ink-muted)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[color:var(--action)]" />
                  <span>No credit card required. Data designed with enterprise-grade safeguards.</span>
                </div>
              </div>
            </form>
          ) : (
            <div id="booking-success-view" className="py-(--space-5) text-center space-y-(--space-5)">
              {bookingOutcome === 'success' ? (
                <>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-(--radius-full) bg-[color:var(--done-tint)] border border-[color:var(--done)]">
                    <CheckCircle2 className="h-8 w-8 text-[color:var(--done)]" />
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[color:var(--ink)]">
                      Booking Confirmed
                    </h3>
                    <p className="mx-auto max-w-sm text-sm leading-normal text-[color:var(--ink-muted)]">
                      Please check your email.
                    </p>
                  </div>

                  <button
                    id="success-close-btn"
                    onClick={handleClose}
                    className="w-full rounded-(--radius-md) border px-(--space-4) py-2.5 text-sm font-semibold transition-all cursor-pointer border-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)] hover:text-[color:var(--ink)] hover:bg-[color:var(--surface-raised)]"
                  >
                    Return to Product Page
                  </button>
                </>
              ) : (
                <>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-(--radius-full) bg-[color:var(--blocked-tint)] border border-[color:var(--blocked)]">
                    <X className="h-8 w-8 text-[color:var(--blocked)]" />
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[color:var(--ink)]">
                      Something went wrong
                    </h3>
                    <p className="mx-auto max-w-sm text-sm leading-normal text-[color:var(--ink-muted)]">
                      {submitError || 'Please try again.'}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      id="retry-booking-btn"
                      onClick={() => {
                        setBookingOutcome('idle');
                        setSubmitError('');
                        setStep(1);
                      }}
                      className="flex-1 rounded-(--radius-md) bg-[color:var(--action)] px-(--space-4) py-2.5 text-sm font-semibold text-[color:var(--on-action)] transition-all hover:bg-[color:color-mix(in_srgb,var(--action)_90%,var(--on-action))] cursor-pointer"
                    >
                      Try Again
                    </button>
                    <button
                      id="error-close-btn"
                      onClick={handleClose}
                      className="flex-1 rounded-(--radius-md) border px-(--space-4) py-2.5 text-sm font-semibold transition-all cursor-pointer border-[color:var(--line)] bg-[color:var(--surface-raised)] text-[color:var(--ink)] hover:text-[color:var(--ink)] hover:bg-[color:var(--surface-raised)]"
                    >
                      Return to Product Page
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
