# 3. Frontend Technology & Concepts Guide – Sunshine HMS

This guide is designed to teach you frontend software engineering from the ground up using real examples from **Sunshine HMS**.

---

## Part 1: Technologies Used in Sunshine HMS

### 1. React (Version 19)
- **What it is**: A JavaScript library developed by Meta (Facebook) for building user interfaces using small, reusable blocks called **components**.
- **Why we use it**: Without React, updating a webpage requires manual DOM manipulation (`document.getElementById().innerText = ...`), which becomes messy and error-prone. React automatically updates the screen whenever application data (state) changes.
- **Where it is used**: Across the entire project. Every screen and modal is a React component.
- **Files**: All `.tsx` files in `src/`.
- **Practical Sunshine HMS Example**:
  When a guest checks in, the room's status changes from `"Available"` to `"Occupied"`. React detects this state change and automatically re-renders that room's card from green to blue without refreshing the page.

### 2. TypeScript (Version ~5.8)
- **What it is**: A superset of JavaScript developed by Microsoft that adds **static type checking**.
- **Why we use it**: Regular JavaScript does not check types. If you accidentally write `room.sampleRatePerNight + "500"`, JavaScript treats it as text concatenation (`"3500500"`) instead of math (`4000`), or crashes if you misspell a property (`room.roomNumbr`). TypeScript catches these errors before you ever run the code.
- **Where it is used**: Every code file in `src/` ends in `.ts` or `.tsx`.
- **Files**: `src/types/hms.ts`, `src/utils/billingUtils.ts`, etc.
- **Practical Sunshine HMS Example**:
  ```typescript
  // src/types/hms.ts
  export interface Room {
    roomNumber: string; // e.g. 'S1', 'B2'
    sampleRatePerNight: number; // Must be a number, not text!
    capacity: number;
    status: 'Available' | 'Booked' | 'Occupied' | 'Maintenance'; // Can only be one of these 4 exact words
  }
  ```

### 3. Vite (Version 6)
- **What it is**: A fast modern frontend build tool and local development server.
- **Why we use it**: Browsers cannot directly understand TypeScript or Tailwind CSS. Vite instantly compiles TypeScript into JavaScript, bundles CSS, and reloads the browser in milliseconds when you save a file (Hot Module Replacement - HMR).
- **Files**: `vite.config.ts`, `package.json`.

### 4. Tailwind CSS (Version 4)
- **What it is**: A utility-first CSS framework. Instead of writing custom CSS rules in separate files, you apply pre-made utility class names directly in HTML elements.
- **Why we use it**: It provides a clean, consistent design system (colors, padding, borders, shadows, responsive layouts) without writing thousands of lines of CSS.
- **Practical Sunshine HMS Example**:
  ```tsx
  // A rounded, emerald green badge for available rooms
  <span className="rounded-full bg-emerald-50 text-emerald-950 border border-emerald-300 px-3 py-1 text-xs font-bold">
    Empty (Free to Give)
  </span>
  ```
  - `bg-emerald-50`: Very light emerald background.
  - `text-emerald-950`: Dark readable emerald text.
  - `border border-emerald-300`: Light emerald border.
  - `px-3 py-1`: Padding (horizontal 12px, vertical 4px).
  - `rounded-full`: Rounded pill shape.
  - `text-xs font-bold`: Small, bold text.

### 5. Lucide React (Version 0.511)
- **What it is**: A library of clean, modern, lightweight SVG icons.
- **Why we use it**: Provides standard hotel symbols (beds, door keys, receipts, calendars, phone, coffee).
- **Practical Sunshine HMS Example**:
  ```tsx
  import { DoorOpen, Phone, Printer } from 'lucide-react';
  <Printer className="h-4 w-4 text-amber-300" />
  ```

---

## Part 2: Core Frontend Concepts Explained Simply

### 1. Components
A component is an independent, reusable piece of user interface. Think of it like a custom LEGO brick.

```tsx
// A simple component that displays a room badge
export function RoomBadge({ roomNumber }: { roomNumber: string }) {
  return (
    <div className="bg-stone-900 text-white px-3 py-1 rounded-xl text-sm font-bold">
      Room #{roomNumber}
    </div>
  );
}
```

### 2. Props (Properties)
Props are inputs passed from a parent component down to a child component, just like arguments passed to a function.

```tsx
// Parent passes props to child:
<RoomStatusBadge status="Available" compact={true} />

// Child receives props:
export const RoomStatusBadge: React.FC<{ status: RoomStatus; compact?: boolean }> = ({ status, compact }) => {
  // Uses status and compact to decide what color and text to display
};
```

### 3. State
State is the memory of a component. When state changes, React automatically re-draws (re-renders) the component on the screen.

```tsx
import { useState } from 'react';

export function Counter() {
  // count is the state variable; setCount is the function to change it
  const [count, setCount] = useState(1);

  return (
    <button onClick={() => setCount(count + 1)}>
      Guests: {count}
    </button>
  );
}
```

### 4. React Hooks
Hooks are special functions starting with `use` that let you "hook into" React features:

#### `useState`
Used for values that change over time:
```tsx
const [guestName, setGuestName] = useState('');
```

#### `useEffect`
Used to perform side-effects, such as saving data to `localStorage` when state changes:
```tsx
useEffect(() => {
  localStorage.setItem('saved_bill', JSON.stringify(bill));
}, [bill]); // Runs whenever 'bill' changes
```

#### Custom Hooks
A function you write to bundle complex state and logic together so components stay clean:
- **`useHmsState()`**: Holds rooms, bookings, and bills, and exposes functions like `addBooking()`.
- **`useTranslation()`**: Provides the current language (`en` or `mr`) and the `t()` translation function.

---

### 5. Forms and Validation
When hotel staff fill in guest details, the application must ensure:
1. The guest name is not empty.
2. The phone number has at least 10 digits.
3. Check-out date is after check-in date.
4. The guest count does not exceed room capacity.

In Sunshine HMS, this is handled in `src/utils/bookingValidation.ts`:
```typescript
if (guestsCount > room.maxCapacity) {
  return { valid: false, error: `Room ${roomNumber} allows maximum ${room.maxCapacity} guests.` };
}
```

---

### 6. LocalStorage
`localStorage` is a key-value database built right inside your web browser.
- **Advantage**: Data persists even if you refresh or close the browser tab.
- **Limitation**: It is local to that specific browser on that computer. It does not share data with other phones or laptops. It also has a ~5MB quota limit.

```typescript
// Saving data:
localStorage.setItem('hotel_key', JSON.stringify(state));

// Loading data:
const raw = localStorage.getItem('hotel_key');
const state = JSON.parse(raw);
```

---

### 7. Responsive Design (Mobile, Tablet, Desktop)
Homestay owners use laptops at the front desk and mobile phones while walking around the property.
Tailwind uses prefixes to style different screen sizes:
- `hidden lg:flex`: Hidden on mobile/tablet, visible as flexbox on large laptop screens (`lg` >= 1024px).
- `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`: 1 column on mobile phones, 2 columns on tablets, 3 columns on desktops.

---

### 8. Internationalization (i18n) – English & Marathi
To make the application bilingual without external bloated libraries, Sunshine HMS uses:
1. `src/i18n/translations/en.ts`: English dictionary.
2. `src/i18n/translations/mr.ts`: Marathi dictionary.
3. `src/i18n/LanguageContext.tsx`: Translation hook.

When a button calls `t('nav.rooms')`:
- If `language === 'en'`, it returns `"2. All 9 Rooms"`.
- If `language === 'mr'`, it returns `"२. सर्व ९ रूम्स"`.
The selected language is saved in `localStorage`, so when you refresh, your language preference is remembered!
