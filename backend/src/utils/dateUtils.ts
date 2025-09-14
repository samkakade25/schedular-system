export function isoDateToDate(iso: string): Date {
    return new Date(iso + "T00:00:00Z");
}

export function dateToIsoDate(d: Date): string {
    return d.toISOString().slice(0, 10);
}

export function getDatesBetween(startIso: string, endIso: string): string[] {
    const res: string[] = [];
    const s = isoDateToDate(startIso);
    const e = isoDateToDate(endIso);
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
        res.push(dateToIsoDate(new Date(d)));
    }
    return res;
}

export function weekdayOfIsoDate(iso: string): number {
    return isoDateToDate(iso).getUTCDay();
}