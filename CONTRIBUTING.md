# Contributing to DummyJSON Admin Dashboard

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the code, not the person
- Help others learn and grow

## Getting Started

### 1. Fork the Repository

Click the "Fork" button on GitHub to create your own copy.

### 2. Clone Your Fork

```bash
git clone https://github.com/YOUR_USERNAME/dummyjson-admin.git
cd dummyjson-admin
```

### 3. Add Upstream Remote

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/dummyjson-admin.git
```

### 4. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

Use descriptive branch names:
- `feature/add-user-export` - for new features
- `fix/search-debounce-bug` - for bug fixes
- `docs/update-readme` - for documentation
- `refactor/optimize-pagination` - for refactoring

## Development Workflow

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment

```bash
cp .env.example .env.local
# Add your NEXTAUTH_SECRET
```

### 3. Run Development Server

```bash
npm run dev
```

### 4. Make Your Changes

- Write clean, readable code
- Follow the existing code style
- Add comments for complex logic
- Update types in `src/types/index.ts`

### 5. Test Your Changes

```bash
# Run ESLint
npm run lint

# Check TypeScript
npx tsc --noEmit

# Build for production
npm run build
```

### 6. Commit Your Changes

```bash
git add .
git commit -m "type: description

- Detailed explanation of changes
- List key modifications
- Reference any related issues (#123)"
```

**Commit types:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Code style (formatting, missing semicolons, etc.)
- `refactor:` - Code refactoring
- `perf:` - Performance improvement
- `test:` - Adding tests
- `chore:` - Build, dependencies, etc.

### 7. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 8. Create a Pull Request

1. Go to GitHub
2. Click "Compare & pull request"
3. Fill in the PR template:
   - **Description**: What does this PR do?
   - **Type**: feat/fix/docs/etc.
   - **Related Issues**: Closes #123
   - **Testing**: How did you test this?
   - **Screenshots**: If UI changes

## Code Style Guide

### TypeScript

```typescript
// Use explicit types
const users: User[] = [];

// Use const by default
const handleClick = () => {};

// Use arrow functions for callbacks
const handleSearch = useCallback((query: string) => {
  // implementation
}, [dependencies]);

// Use interfaces for objects
interface UserProps {
  user: User;
  onSelect: (id: number) => void;
}

// Use enums for constants
enum UserRole {
  Admin = 'admin',
  User = 'user',
}
```

### React Components

```typescript
// Use functional components
export default function UserCard({ user }: UserCardProps) {
  return (
    <Card>
      {/* JSX */}
    </Card>
  );
}

// Use React.memo for list items
const UserRow = memo(({ user, onSelect }: UserRowProps) => (
  <TableRow onClick={() => onSelect(user.id)}>
    {/* JSX */}
  </TableRow>
));

// Use useCallback for event handlers
const handleClick = useCallback(() => {
  // implementation
}, [dependencies]);

// Use useMemo for expensive computations
const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);
```

### Naming Conventions

- **Components**: PascalCase (`UserCard.tsx`)
- **Functions**: camelCase (`handleClick`, `formatDate`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Types**: PascalCase (`User`, `UserProps`)
- **Files**: kebab-case (`user-card.tsx`)

## Testing

### Manual Testing Checklist

Before submitting a PR, test:

- [ ] Feature works as expected
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] ESLint passes
- [ ] Responsive design works (mobile/tablet/desktop)
- [ ] Error states handled
- [ ] Loading states shown
- [ ] No performance regressions

### Running Tests

```bash
# ESLint
npm run lint

# TypeScript
npx tsc --noEmit

# Build
npm run build
```

## Documentation

### Update README if:
- Adding new features
- Changing setup instructions
- Modifying architecture

### Update CHECKLIST.md if:
- Adding new functionality
- Fixing bugs
- Improving performance

### Add comments for:
- Complex algorithms
- Non-obvious logic
- Performance optimizations
- Workarounds or hacks

## Pull Request Process

1. **Update your branch** with latest main:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Resolve conflicts** if any:
   ```bash
   # Fix conflicts in files
   git add .
   git rebase --continue
   ```

3. **Force push** to your fork:
   ```bash
   git push -f origin feature/your-feature-name
   ```

4. **Wait for review**:
   - Maintainers will review your PR
   - Address feedback and make changes
   - Push updates to the same branch

5. **Merge**:
   - Once approved, your PR will be merged
   - Your branch will be deleted

## Common Issues

### "Your branch is behind the upstream"

```bash
git fetch upstream
git rebase upstream/main
git push -f origin feature/your-feature-name
```

### "Merge conflicts"

```bash
# Resolve conflicts in your editor
git add .
git rebase --continue
```

### "ESLint errors"

```bash
npm run lint -- --fix
```

### "TypeScript errors"

```bash
npx tsc --noEmit
# Fix errors shown in output
```

## Performance Guidelines

When contributing, keep performance in mind:

- Use `React.memo` for list items
- Use `useCallback` for event handlers
- Use `useMemo` for expensive computations
- Avoid inline functions in JSX
- Use API-side pagination
- Implement debouncing for search
- Cache API responses

## Security Guidelines

- Never commit `.env.local`
- Never commit API keys or tokens
- Validate user input
- Sanitize data before display
- Use HTTPS for API calls
- Keep dependencies updated

## Questions?

- Check existing issues and discussions
- Open a new issue with your question
- Tag maintainers if urgent

## Recognition

Contributors will be recognized in:
- README.md contributors section
- GitHub contributors page
- Release notes

Thank you for contributing! 🎉
