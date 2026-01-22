// Define interfaces for better type safety
export interface Option {
    label: string;
    value: string;
}

export const genderOptions: Option[] = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
    { label: 'Gender-Neutral', value: 'neutral' },
];

export const originOptions: Option[] = [
    { label: 'English', value: 'english' },
    { label: 'French', value: 'french' },
    { label: 'German', value: 'german' },
    { label: 'Spanish', value: 'spanish' },
    { label: 'Italian', value: 'italian' },
    { label: 'Greek', value: 'greek' },
    { label: 'Latin', value: 'latin' },
    { label: 'Nordic', value: 'nordic' },
    { label: 'Japanese', value: 'japanese' },
    { label: 'Chinese', value: 'chinese' },
    { label: 'Indian', value: 'indian' },
    { label: 'Hebrew', value: 'hebrew' },
    { label: 'Arabic', value: 'arabic' },
    { label: 'Mythological', value: 'mythological' },
    { label: 'Modern / Invented', value: 'modern' },
];

export const themeOptions: Option[] = [
    { label: 'Nature-inspired', value: 'nature' },
    { label: 'Virtues', value: 'virtues' },
    { label: 'Powerful', value: 'strong' },
    { label: 'Unique', value: 'unique' },
    { label: 'Classic', value: 'classic' },
    { label: 'Modern/Trendy', value: 'trendy' },
    { label: 'Short & Sweet', value: 'short_sweet' },
    { label: 'Long & Elegant', value: 'long_elegant' },
    { label: 'Mysterious', value: 'mysterious' },
    { label: 'Royal', value: 'royal' },
    { label: 'Literary', value: 'literary' },
];

export const lengthOptions: Option[] = [
    { label: 'Short (1-2 Syllables)', value: 'short' },
    { label: 'Medium (2-3 Syllables)', value: 'medium' },
    { label: 'Long (3+ Syllables)', value: 'long' },
];