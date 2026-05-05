# Quick Reference Guide - UI Components & Utilities

## 🎨 UI Components

### LoadingSpinner
```typescript
import LoadingSpinner from '@/components/ui/LoadingSpinner';

// Full-page loading
<LoadingSpinner fullPage message="Loading dashboard..." />

// Inline loading
<LoadingSpinner message="Fetching data..." />

// Just spinner
<LoadingSpinner />
```

### ErrorAlert
```typescript
import ErrorAlert from '@/components/ui/ErrorAlert';

<ErrorAlert 
  message="Failed to load users"
  onRetry={() => fetchUsers()}
  onDismiss={() => setError(null)}
/>
```

### LoadingSkeleton
```typescript
import { TableSkeleton, CardGridSkeleton, DetailSkeleton } from '@/components/ui/LoadingSkeleton';

// Table loading state
<TableSkeleton rows={10} columns={7} />

// Grid loading state
<CardGridSkeleton count={12} />

// Detail page loading state
<DetailSkeleton />
```

### ErrorBoundary
```typescript
import ErrorBoundary from '@/components/layout/ErrorBoundary';

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

## 🛠️ Utility Functions

### formatCurrency
```typescript
import { formatCurrency } from '@/lib/utils/formatters';

formatCurrency(99.99)           // "$99.99"
formatCurrency(1234.56, 'EUR')  // "€1,234.56"
```

### formatDate
```typescript
import { formatDate } from '@/lib/utils/formatters';

formatDate('2024-01-15')  // "Jan 15, 2024"
formatDate('2024-12-25')  // "Dec 25, 2024"
```

### getInitials
```typescript
import { getInitials } from '@/lib/utils/formatters';

getInitials('John', 'Doe')    // "JD"
getInitials('Jane', 'Smith')  // "JS"
```

### truncateText
```typescript
import { truncateText } from '@/lib/utils/formatters';

truncateText('Hello World', 5)      // "Hello..."
truncateText('Product Name', 8)     // "Product..."
```

### capitalize
```typescript
import { capitalize } from '@/lib/utils/formatters';

capitalize('hELLO')   // "Hello"
capitalize('wORLD')   // "World"
```

### formatPhoneNumber
```typescript
import { formatPhoneNumber } from '@/lib/utils/formatters';

formatPhoneNumber('1234567890')  // "(123) 456-7890"
```

### getStockStatus
```typescript
import { getStockStatus } from '@/lib/utils/formatters';

getStockStatus(75)   // { label: 'In Stock', color: 'success' }
getStockStatus(30)   // { label: 'Low Stock', color: 'warning' }
getStockStatus(5)    // { label: 'Critical', color: 'error' }
```

## 📄 Error Pages

### 404 Not Found
- Route: `/not-found`
- Automatically shown for non-existent routes
- Buttons: "Go to Dashboard", "Go Back"

### Error Boundary
- Route: `/error`
- Automatically shown for unhandled errors
- Shows error message and "Try Again" button

## ⚙️ Configuration

### Environment Variables
```bash
# .env.local
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
```

Generate secure secret:
```bash
openssl rand -base64 32
```

## 🚀 Performance Features

### React.memo with Custom Comparator
```typescript
const UserRow = memo(
  Component,
  (prev, next) => prev.user.id === next.user.id && prev.user === next.user
);
```

### displayName for DevTools
```typescript
ProductCard.displayName = 'ProductCard';
```

### Dynamic Route Export
```typescript
export const dynamic = 'force-dynamic';
```

## 📊 Component Locations

| Component | Path |
|-----------|------|
| LoadingSpinner | `src/components/ui/LoadingSpinner.tsx` |
| ErrorAlert | `src/components/ui/ErrorAlert.tsx` |
| LoadingSkeleton | `src/components/ui/LoadingSkeleton.tsx` |
| ErrorBoundary | `src/components/layout/ErrorBoundary.tsx` |
| Formatters | `src/lib/utils/formatters.ts` |
| 404 Page | `src/app/not-found.tsx` |
| Error Page | `src/app/error.tsx` |
| Global CSS | `src/app/globals.css` |

## 🎯 Common Patterns

### Loading State
```typescript
if (isLoading) {
  return <LoadingSkeleton />;
}
```

### Error State
```typescript
if (error) {
  return (
    <ErrorAlert 
      message={error}
      onRetry={handleRetry}
    />
  );
}
```

### Formatted Display
```typescript
<Typography>{formatCurrency(product.price)}</Typography>
<Typography>{formatDate(user.birthDate)}</Typography>
<Avatar>{getInitials(user.firstName, user.lastName)}</Avatar>
```

### Stock Status
```typescript
const { label, color } = getStockStatus(product.stock);
<Chip label={label} color={color} />
```

## 📱 Responsive Design

All components are responsive with Material UI Grid:
- `xs`: Mobile (0px+)
- `sm`: Tablet (600px+)
- `md`: Desktop (960px+)
- `lg`: Large (1280px+)

## ♿ Accessibility

- All components use Material UI (WCAG compliant)
- Semantic HTML structure
- Proper ARIA labels
- Keyboard navigation support
- Color contrast ratios met

## 🔍 Debugging

### React DevTools
- ProductCard shows "ProductCard" (not "memo(Component)")
- UserRow shows "UserRow" (not "memo(Component)")
- Easier to identify performance issues

### Console Logging
- ErrorBoundary logs errors in development
- Check browser console for details

## 📚 Additional Resources

- [Material UI Documentation](https://mui.com)
- [Next.js Documentation](https://nextjs.org)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)

---

**Last Updated**: 2024
**Status**: ✅ Production Ready
