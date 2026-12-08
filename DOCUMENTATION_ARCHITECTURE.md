# Runtime, ticketing and documentation architecture

The diagrams describe the local examples and the separate staged deployment patterns. PostgreSQL, Redis, Storage and local mail stay within one Compose project. Apply these diagrams to the installation matching the [version matrix](DOCUMENTATION_MATRIX.md).

~~~mermaid
flowchart LR
    W[Windows browser] --> D[Docker Desktop on WSL 2]
    D --> A[Frontend SSR and Laravel API]
    A --> DB[(PostgreSQL)]
    A --> R[(Redis)]
    A --> S[(Storage)]
    A --> M[Local Mailpit]
~~~

~~~mermaid
flowchart LR
    H[Your website] --> L[Public event link or widget]
    L --> C[Checkout]
    C --> O[Order confirmation]
    O --> E[Ticket email and QR]
    E --> Q[Check-in list]
    C --> V[Authorized webhook receiver]
~~~

~~~mermaid
flowchart LR
    V[Visitor] --> DNS[DNS name]
    DNS --> T[HTTPS reverse proxy]
    T --> A[App on private interface]
    A --> D[(Private database and Storage)]
    D --> B[Encrypted backup with checksum]
    B --> Q[Independent restore project]
~~~

~~~mermaid
flowchart LR
    U[Verified upstream ref] --> B[Reviewed Burmese source]
    B --> P[Approved downstream work]
    P --> L[Documentation / candidate branch]
    L --> V[Acceptance and archived revision]
~~~

- Keep compatible Compose and env files, image ID, database dump, Storage bytes and checksum list together.
- Deploy only after identifying the expected checkout and project. Edit docs on a reviewable branch; qualification can advance the approved ref.
- Source releases, app images and documentation revisions have separate identities. Compare all three before recovery.
