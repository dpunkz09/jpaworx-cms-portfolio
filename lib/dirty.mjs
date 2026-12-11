// Form state is compared against the last saved (or initial) snapshot, not the active tab.
export const snapshot=value=>JSON.stringify(value);
export const hasChanges=(value,baseline)=>snapshot(value)!==baseline;
