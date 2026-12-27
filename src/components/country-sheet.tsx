import { Pressable, View } from 'react-native';

import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';

export type Country = { name: string; code: string; flag: string };

/** A few to choose from. A real app would list them all, with a search field. */
export const COUNTRIES: [Country, ...Country[]] = [
  { name: 'Netherlands', code: '+31', flag: '🇳🇱' },
  { name: 'Germany', code: '+49', flag: '🇩🇪' },
  { name: 'Iran', code: '+98', flag: '🇮🇷' },
  { name: 'Turkey', code: '+90', flag: '🇹🇷' },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { name: 'United States', code: '+1', flag: '🇺🇸' },
];

type CountrySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selected: Country;
  onSelect: (country: Country) => void;
};

export function CountrySheet({ onOpenChange, onSelect, open, selected }: CountrySheetProps) {
  return (
    <Sheet accessibilityLabel="Choose a country" onOpenChange={onOpenChange} open={open}>
      <View accessibilityRole="radiogroup">
        {COUNTRIES.map((country) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: country === selected }}
            className="min-h-14 flex-row items-center gap-3 active:opacity-60"
            key={country.name}
            onPress={() => onSelect(country)}
          >
            <Text className="text-lg">{country.flag}</Text>
            <Text className="flex-1" variant={country === selected ? 'label' : 'body'}>
              {country.name}
            </Text>
            {/* The invisible mark keeps the plus sign in front in right-to-left text. */}
            <Text className="text-muted-foreground">{`\u200E${country.code}`}</Text>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}
