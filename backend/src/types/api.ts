export type SlotView = {
    source: "RECURRING" | "MODIFY" | "ONE_OFF";
    recurringSlotId?: number;
    exceptionId?: number;
    startTime: string;
    endTime: string;
    title?: string | null;
    note?: string | null;
};

export type DayView = {
    date: string;
    slots: SlotView[];
};