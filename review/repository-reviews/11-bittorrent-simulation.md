# BitTorrent Simulation — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

A compact peer-to-peer systems implementation that demonstrates protocol state, TCP concurrency and distributed coordination. It is supporting evidence, not a flagship project.

## Scale and ownership

- Branch: `main`, head `ce142e9`.
- Three commits under Anurag's GitHub identity.
- Java implementation with source and compiled `.class` files committed; one README; no CI.
- The README describes a standalone thirteen-group, forty-six-assertion test harness.

## Work performed

- Implemented a multi-process peer-to-peer file-sharing simulation over TCP sockets.
- Included handshake, bitfield, interested/not-interested, choke/unchoke, request and piece message flow.
- Implemented preferred-neighbor and optimistic-unchoking logic and completion termination.
- Added configuration-driven peer execution and a test runner.

## Limitations

- It is a course-protocol simulation, not interoperable with the public BitTorrent ecosystem.
- Compiled `.class` files and IDE/build artifacts should not be versioned.
- Tests are custom rather than CI-integrated JUnit tests.
- No performance or failure-injection analysis is preserved.

## Repository actions

1. Remove binaries and add a standard Maven/Gradle build.
2. Convert assertions to JUnit and add CI.
3. Add a message-flow diagram and one multi-peer run recording.
4. Test disconnects, duplicate pieces, malformed messages and slow peers.

## Short copy

**Card:** A Java peer-to-peer file-distribution simulation implementing BitTorrent-style protocol messages, choking policy, concurrent peers and completion detection.
