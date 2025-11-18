# Contributing to Meme Propagation Lab

Thanks for your interest in contributing! This project is a laboratory for understanding community culture through data.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone <your-fork-url>`
3. Install dependencies: `npm install && cd web && npm install`
4. Create a branch: `git checkout -b feature/your-feature-name`

## Development Setup

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Push schema
npm run db:push

# Seed data
npm run db:seed

# Start API
npm run dev

# In another terminal: Start web UI
cd web && npm run dev
```

## Code Style

- TypeScript strict mode is enabled
- Use ESLint and Prettier (configs provided)
- Follow existing patterns for consistency

**Format before committing:**

```bash
npm run format
npm run lint
```

## Testing

All new features should include tests:

```bash
npm test
```

Test files go in `src/test/` with `.test.ts` extension.

## Commit Messages

Use clear, descriptive commit messages:

```
feat: add sentiment analysis to metrics
fix: correct diversity score calculation
docs: update API documentation
test: add tests for bulk occurrence logging
```

## Pull Request Process

1. Update README.md with any new features
2. Add tests for new functionality
3. Ensure all tests pass
4. Update API.md if adding new endpoints
5. Submit PR with clear description

## Areas for Contribution

### High Priority
- [ ] Sentiment analysis integration
- [ ] Discord/Slack bot integrations
- [ ] Semantic clustering of similar memes
- [ ] Predictive modeling for meme virality

### Medium Priority
- [ ] GraphQL API layer
- [ ] WebSocket support for real-time updates
- [ ] Export functionality (CSV, JSON)
- [ ] Advanced visualization components

### Good First Issues
- [ ] Add more seed data examples
- [ ] Improve error messages
- [ ] Add more test coverage
- [ ] Documentation improvements

## Questions?

Open an issue with the `question` label.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
