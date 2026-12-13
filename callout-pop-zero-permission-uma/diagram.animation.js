// Descriptor for the UMA lab, "Auth-Callout: BFF-Initiated SPA Login, PoP Zero Permission (UMA)".
// Copied verbatim from lab 5's descriptor (nats-animation-spa-pop-auth-callout's
// callout-pop-zero-permission.animation.js) as the starting point for the UMA-specific additions
// (the permission ticket, the exchange for an RPT, the sealed RPT tag). Every sequence below still
// describes lab 5's own behavior, faithfully, until those additions are made — the fidelity tags and
// source: citations are intentionally unchanged.
// Animation descriptor for lab 5, "Auth-Callout: BFF-Initiated SPA Login, PoP
// Zero Permission". Written by hand from the existing script and markup, in the
// draft format of the animation-building-skill (core/descriptor.md). Nothing reads it yet.
//
// Derived from geekdotdev/nats-nkey-demo-priv at commit b3a379d (clean tree):
//   spa-server/public/gateways/callout-pop-zero-permission-gateway.js  sha256 a8e993bd076a464b...
//   spa-server/public/gateways/callout-pop-zero-permission-gateway.html sha256 deeff90ba2bbee58...
//
// Data only: no functions, everything here is JSON-compatible.
//
// SEMANTICS USED HERE (the format did not define these; see FINDINGS.md F8):
//   `do` runs its actions in order. `reveal`, `hide` and `acknowledge` block until
//   they finish. `narrate` and `hint` are instant. `move` starts a transition and
//   does NOT block: what follows a move is a separate rule triggered by its arrival.
//   `after: ms` delays an action from the moment the previous one finished.
//   A DATUM, once satisfied, plays its `acknowledge` on all its targets together; its
//   `narrate` and the triggers it activates then fire when that completes.
//   Behavior is written in the ontology's primitives, not as the script's mechanics
//   (no glow counters, no flag chain).
//
// MARKS: "// FINDING Fn" points at a place where the format had to be stretched or
// where the source disagrees with the ontology. Details are in lab 5's own FINDINGS.md
// (nats-animation-spa-pop-auth-callout/FINDINGS.md) — not copied into this repo, matching
// how lab 6's descriptor cites it in place rather than duplicating it.

export default {
  version: 1,

  diagramLabel: 'callout-pop-zero-permission-uma',

  // The diagram this descriptor animates: the SVG lives there, and the descriptor holds no geometry. A path
  // relative to this file. The page also holds prose and a Continue button; tools take only its
  // `<div class="diagram">` block.
  markup: 'diagram.html',
  title: 'Auth-Callout: BFF-Initiated SPA Login, PoP Zero Permission (UMA)',

  // The run-time switches, all in one place (core/descriptor.md §2.1): edit these directly, no skill needed.
  settings: {
    // One factor on every duration and delay: 1 is as authored, 2 is twice as slow, 0.5 twice as fast.
    paceMultiplier: 1,

    // Interaction mode (ontology rules 17 to 19). User-driven by default. The viewer may switch to
    // automated with the switch beside Replay, and then each armed gesture is pressed for them after
    // 800 ms, acknowledged by a short blue glow on the pressed feature (the browser node), so it is
    // visible that a press happened. The lifecycle (gating, consumption, hints, datums) is the same.
    interactionModes: {
      default: 'user-driven',
      toggle: true,
      simulated: { delayMs: 800, acknowledge: { color: '#1e88e5', durationMs: 400 } },
    },

    // Attribution (core/descriptor.md §3.3): its own zone, `credits`, in the one free corner of this canvas
    // (top-right). `author` is stated explicitly (core/ontology.md §E, explicit intent) — the renderer does
    // no git-identity lookup or other environment interpolation of its own, so the value here is what shows,
    // whether this descriptor is exported to a static file or, as in nats-nkey-demo-priv's lab 5, consumed
    // directly by createInterpreter.
    attributionMetadata: { zone: 'credits', repo: true, author: 'Charlie Federspiel', fadeAfterSeconds: 8 },

    // Authoring aid (core/descriptor.md §3.4): a numbered grid in the SVG's own coordinates. Switch on while
    // placing things; the validator warns until it is off again.
    gridLayer: { enabled: false, stepUserUnits: 50 },
  },

  // FINDING F1: names are mapped to elements EXPLICITLY. The ids in the markup do not
  // follow one scheme (the browser-broker line is `dg-line-<diagram-label>`, with no name), so
  // `element` is the id without its `-<diagram-label>` suffix and is never inferred.
  nodes: [
    { name: 'keycloak', element: 'dg-box-keycloak', label: 'Keycloak' },
    { name: 'auth-callout', element: 'dg-box-authcallout', label: 'auth-callout' },
    { name: 'signing-service', element: 'dg-box-signingservice', label: 'dpop-zero-permission-user-signing-service' },
    { name: 'spa-server', element: 'dg-box-spa', label: 'spa-server' },
    { name: 'broker', element: 'dg-box-broker', label: 'NATS Broker' },
    { name: 'logging-clients', element: 'dg-box-loggingclients', label: 'logging-clients' },
    // FINDING F7: the script adds a `diagram-clickable` class when the browser becomes
    // clickable. Not declared here: an interpreter derives it from "armed by a phase".
    { name: 'browser', element: 'dg-node-browser', label: 'Web Browser', gesture: true, hint: 'Click to request login form' },
    { name: 'init-containers', element: 'dg-init-containers', label: 'Init Containers', group: true },
  ],

  // `a` -> `b` is "forward". Every channel starts hidden: a client does not appear
  // to connect before it needs to (domains/nats-oidc/patterns.md, pattern 1).
  channels: [
    // authenticated/authenticatedBy (core/descriptor.md §2): each of these three NATS connections is a
    // declared, tracked state, set true by its own connect handshake's closing glow. Nothing routes on it
    // yet (validatorExceptions below is what actually clears their overlay escalations, not this).
    { name: 'broker-browser', element: 'dg-line', a: 'broker', b: 'browser', duration: 1300, visibility: 'hidden', authenticated: false, authenticatedBy: 'browser-authenticated' }, // ch1
    { name: 'spa-browser', element: 'dg-line-browser', a: 'spa-server', b: 'browser', duration: 900, visibility: 'hidden' }, // ch2
    { name: 'broker-logging', element: 'dg-line-loggingclient', a: 'broker', b: 'logging-clients', duration: 1200, visibility: 'hidden', authenticated: false, authenticatedBy: 'logging-client-authenticated' }, // ch3
    { name: 'browser-keycloak', element: 'dg-line-keycloak', a: 'browser', b: 'keycloak', duration: 1800, visibility: 'hidden' }, // ch4
    // spa-server <-> Keycloak: the /auth/callback code exchange (FINDING F19), matching Lab 2's own
    // callout-gateway.js pattern. A straight line, not curved like ch4 above — it crosses the
    // private-network zone, an accepted violation of the usual no-crossing rule, per the user.
    { name: 'spa-keycloak', element: 'dg-line-spakeycloak', a: 'spa-server', b: 'keycloak', duration: 1600, visibility: 'hidden' }, // ch6
    { name: 'broker-auth-callout', element: 'dg-line-authcallout', a: 'broker', b: 'auth-callout', duration: 800, visibility: 'hidden', authenticated: false, authenticatedBy: 'auth-callout-authenticated' }, // ch7
    {
      name: 'spa-signing', element: 'dg-line-signingservice', a: 'spa-server', b: 'signing-service', duration: 800, // ch8
      visibility: 'hidden', style: 'mtls', label: { element: 'dg-line-signingservice-label', text: 'mTLS' },
    },
    // UMA addition: the signing service's own Protection API conversation with Keycloak — one
    // connection, three round trips (PAT grant, ticket mint, ticket exchange; oidc-auth-callout's
    // umaticket.Client.RequestingPartyToken, called from dpop-zero-permission-user-signing-service's
    // handleIdentity, as part of the one identity-mint request). Minting and sealing the RPT into the
    // JWT (this channel) is the same regardless of which mapper later reads it — see ch10 below for
    // the one that actually does, at CONNECT time, for an account configured for it. signing-service
    // is a private-network zone member, keycloak is not — a member/non-member crossing, permitted
    // once (core/ontology.md, zone rules).
    { name: 'signing-keycloak', element: 'dg-line-signingkeycloak', a: 'signing-service', b: 'keycloak', duration: 700, visibility: 'hidden' }, // ch9
    // UMA addition: auth-callout's own, separate Protection API conversation with Keycloak, at NATS
    // CONNECT time — oidc-auth-callout's umaintrospectmapper.Mapper, calling
    // umaticket.IntrospectRPT (RFC 7662 token introspection) to resolve the opaque RPT the uma-rpt
    // tag carries into its actual permissions. This is the account-selected alternative to
    // umamapper's local, no-network verification (see `authorization-delegation` below): the same
    // lab can run either, per account, from manifest.json's own uma.type — this diagram depicts an
    // account configured for "introspect". auth-callout is a private-network zone member, keycloak
    // is not — the same permitted member/non-member crossing ch9 uses.
    { name: 'authcallout-keycloak', element: 'dg-line-authcalloutkeycloak', a: 'auth-callout', b: 'keycloak', duration: 700, visibility: 'hidden' }, // ch10
  ],

  // Padding is computed from the SVG rectangle against the two member nodes.
  // FINDING F12: the markup's zone does NOT enclose the `scoped-signing` volume that
  // docks at the signing service, nor the `auth-signing-key` volume that docks at auth-callout
  // (each is tucked under its service's left edge, so it sits partly outside the zone),
  // although the ontology makes docked assets members.
  zones: [
    {
      name: 'private-network', element: 'dg-zone-privatenet', label: 'Private network',
      members: { nodes: ['auth-callout', 'signing-service'], volumes: ['auth-signing-key', 'scoped-signing'] },
      padding: { left: 16, top: 26, right: 16, bottom: 15 },
    },
    // The attribution box's zone has no members (core/descriptor.md §3.3): an attribution box, not a trust boundary.
    { name: 'credits', element: 'dg-zone-credits', label: 'Credits', members: { nodes: [], volumes: [] }, padding: { left: 0, top: 0, right: 0, bottom: 0 } },
  ],

  // Start positions stay in the SVG. Offset = the docking move (playVolumeDocking).
  volumes: [
    // y offsets below are not the original lab 5 / Phase-B values: the user has since moved each
    // volume's starting position (visible, pre-dock, inside Init Containers) several times, asking
    // each time only about that starting appearance, never about where the volume ends up docked —
    // so each offset's y was adjusted by the same negative amount as its own start's y delta, to
    // hold the docked (final) position exactly where it was before this round of feedback began
    // (opjwt: y64 at broker; scoped-signing: y151 at signing-service; user-creds: y204 at
    // logging-clients — see each volume's own comment in diagram.html for the start-side history).
    { name: 'opjwt', element: 'dg-vol-opjwt', label: 'operator jwt', consumer: 'broker', offset: { x: 442, y: -120 } },
    { name: 'scoped-signing', element: 'dg-vol-creds', label: 'scoped-zero-perm-signing', consumer: 'signing-service', offset: { x: 69, y: -134 } },
    { name: 'user-creds', element: 'dg-vol-creds2', label: 'nats-user-creds', consumer: 'logging-clients', offset: { x: 549, y: -116 } },
    // The AUTH account's signing key pair: two volumes in adjacent rows, touching, the private half docking at auth-callout and
    // the public half at the broker, below the operator jwt. Same icon color, so they read as one pair.
    // Same reasoning as opjwt/scoped-signing/user-creds above: y adjusted to hold the docked
    // position at auth-callout (y40) and the broker (y86) exactly where it was before the user's
    // starting-position feedback, since none of that feedback was about the docked position.
    { name: 'auth-signing-key', element: 'dg-vol-authkey', label: 'AUTH account signing key', consumer: 'auth-callout', offset: { x: 43, y: -188 }, icons: ['authAccountPrivateKeyHalf'] },
    { name: 'auth-signing-pub-key', element: 'dg-vol-authpubkey', label: 'AUTH account signing JWT', consumer: 'broker', offset: { x: 409, y: -164 }, icons: ['authAccountPublicKeyHalf'] },
  ],

  // The narration log, declared explicitly (core/descriptor.md §2). Its id/class convention is
  // fixed by the markup contract, not composed from `element` — see the gateway markup. On a
  // narrow viewport it moves below the diagram; a hard rule (core/ontology.md rule 27), not
  // something this descriptor can change.
  eventLog: { element: 'log' },

  durations: {
    // The two autonomous handshakes start together, so every leg of both uses this
    // one duration (core/timing.md section 3). The auth-callout crawlers move ~2.7x faster.
    handshakeLeg: { link: 'channel:broker-logging' },
    reveal: 700,          // LINE_ACK_DURATION in the script
    acknowledge: 700,     // the same constant
    dock: 900,            // playVolumeDocking
    narration: 2000,      // spacing of the init narration
    initFadeDelay: 2000,  // Init Containers hold after docking...
    initFade: 600,        // ...then fade
    traffic: 3000,        // steady-state cadence
  },

  datums: [
    // FINDING F3: a datum whose condition is time only ("2 s after the last narration
    // line posts"). Internal: it has no log line.
    { name: 'init-container-completed', label: 'Init container completed', when: { delay: 12000 } },

    // Satisfied when the volumes have docked. Its closing acknowledgement is the five
    // service boxes glowing together (spa-server has no volume yet glows too), and its
    // triggers fire when that completes: the handshakes start, Keycloak glows, the
    // Init Containers box fades (see `ready-follow-ups`).
    // FINDING F10: a condition on the completion of a channel-less, named move.
    {
      name: 'all-services-ready', label: 'All services are ready',
      when: { completed: 'dock-volumes' },
      acknowledge: { targets: ['broker', 'spa-server', 'logging-clients', 'auth-callout', 'signing-service'], duration: '@acknowledge' },
      narrate: 'All services are ready.',
    },

    // The connection datums are satisfied by the OK (or token response) ARRIVING.
    // The glow on the line is their closing acknowledgement.
    { name: 'logging-client-authenticated', label: 'Logging client is NATS authenticated',
      when: { arrival: { channel: 'broker-logging', direction: 'forward', asset: 'natsOk' } },
      acknowledge: { targets: ['broker-logging'], duration: '@acknowledge' },
      narrate: 'Logging client is NATS authenticated and starts sending payloads' },
    { name: 'auth-callout-authenticated', label: 'auth-callout is NATS authenticated',
      when: { arrival: { channel: 'broker-auth-callout', direction: 'forward', asset: 'natsOk' } },
      acknowledge: { targets: ['broker-auth-callout'], duration: '@acknowledge' },
      narrate: 'auth-callout is NATS authenticated and ready to serve authorization requests' },

    { name: 'login-page-served', label: 'Login page served',
      when: { arrival: { channel: 'browser-keycloak', direction: 'return', asset: 'pageServe' } } },
    { name: 'oidc-authenticated', label: 'OIDC authenticated',
      // FINDING F19: satisfied by the /auth/callback response reaching the browser, not by tokens
      // arriving directly from Keycloak (that was the pre-F19 simplification). Still acknowledged on
      // browser-keycloak (not spa-browser): conceptually this closes out the browser's relationship
      // with Keycloak, even though the last leg's bytes travel over spa-browser.
      when: { arrival: { channel: 'spa-browser', direction: 'forward', asset: 'appRedirect' } },
      acknowledge: { targets: ['browser-keycloak'], duration: '@acknowledge' } },
    // UMA addition: this datum now fires on the re-minted JWT (sealed with the UMA RPT alongside the
    // access-token claim), not the plain one — the PAT/ticket/RPT round trip is folded into this same
    // identity-mint call (see `key-bound-jwt-issuance`), not a later, separate re-mint.
    { name: 'zero-permission-jwt-held', label: 'Browser holds a zero-permission JWT',
      when: { arrival: { channel: 'spa-browser', direction: 'forward', asset: 'zpJwtWithRpt' } },
      narrate: "Browser now holds a zero-permission NATS user JWT for its own key, carrying both the OIDC access token and a UMA RPT for the requested subject" },
    { name: 'browser-authenticated', label: 'Browser is NATS authenticated',
      when: { arrival: { channel: 'broker-browser', direction: 'forward', asset: 'natsOk' } },
      acknowledge: { targets: ['broker-browser'], duration: '@acknowledge' },
      narrate: 'Browser is NATS authenticated, with both its role-mapped grants and its UMA-granted subject.' },
  ],

  lanes: [
    {
      name: 'setup', subject: 'the stack coming up',
      entry: { start: true },
      phases: [
        { name: 'provisioning', timebox: 'timed', exit: 'init-container-completed' },
        { name: 'docking', timebox: 'event-bounded', exit: 'all-services-ready' },
      ],
    },
    {
      name: 'logging-client', subject: "the logging client's connection to the broker",
      entry: { datum: 'all-services-ready' },
      phases: [
        { name: 'connect', timebox: 'event-bounded', exit: 'logging-client-authenticated' },
        { name: 'steady', timebox: 'open-ended' },
      ],
    },
    {
      name: 'auth-callout', subject: "auth-callout's connection to the broker",
      entry: { datum: 'all-services-ready' },
      // No later phase: what auth-callout does once connected (serving delegations) is the
      // user-session lane's `authorization-delegation`, which is guarded on this datum.
      // FINDING F15: a datum consumed only by a guard in another lane is not terminal.
      phases: [
        { name: 'connect', timebox: 'event-bounded', exit: 'auth-callout-authenticated' },
      ],
    },
    {
      // FINDING F13: the script gates each click with a chain of flags. Here each step is
      // its own user-paced phase that arms the gesture, so the flag chain disappears.
      name: 'user-session', subject: "the browser's session",
      entry: { datum: 'all-services-ready' },
      phases: [
        { name: 'request-login-form', timebox: 'user-paced', arms: ['browser'], exit: 'login-page-served' },
        { name: 'sign-in', timebox: 'user-paced', arms: ['browser'], exit: 'oidc-authenticated' },
        { name: 'initiate-session', timebox: 'user-paced', arms: ['browser'], exit: 'zero-permission-jwt-held' },
        { name: 'subscribe', timebox: 'user-paced', arms: ['browser'], exit: 'browser-authenticated' },
        { name: 'interactive', timebox: 'open-ended', arms: ['browser'] },
      ],
    },
  ],

  sequences: [
    // ------------------------------------------------------------------ setup
    {
      name: 'provisioning-narration', lane: 'setup', phase: 'provisioning',
      fidelity: 'faithful', source: 'init/init-jwt-users.sh: operator and tenant account, signing keys, user credentials',
      rules: [
        { on: { start: true }, do: [
          { narrate: 'Init container creates an Operator and at least 1 Tenant Account JWT' },
          { narrate: 'These JWTs are written to a shared volume used by the broker', after: 2000 },
          { narrate: "And the AUTH Account's signing key is written to a shared volume used by Auth-Callout along with json realm-to-nats mapping.", after: 2000 },
          { narrate: "Its public key goes into the AUTH Account's JWT, in a shared volume the broker reads to verify what the signing key signs.", after: 2000 },
          { narrate: 'And a role-scoped AUTH signing key, able to mint only zero-permission users, is written to a shared volume used by the dpop-zero-permission-user-signing-service.', after: 2000 },
          { narrate: "A User JWT signed by the Account's Signing Key and written to a shared volume used by the logging-client", after: 2000 },
        ] },
      ],
    },
    {
      name: 'volume-docking', lane: 'setup', phase: 'docking',
      fidelity: 'metaphor',
      explains: "a shared volume as the dependency between an init container's output and the service that consumes it; nothing really moves",
      rules: [
        // FINDING F10: a grouped, channel-less move with a name that a condition can refer to.
        { on: { datum: 'init-container-completed' }, do: [
          { dock: ['opjwt', 'scoped-signing', 'user-creds', 'auth-signing-key', 'auth-signing-pub-key'], duration: '@dock', name: 'dock-volumes' },
        ] },
      ],
    },
    {
      // What "All services are ready" sets off. In the script these run at the moment the
      // five glows finish, which is exactly when the datum's triggers fire here.
      name: 'ready-follow-ups', lane: 'setup', phase: 'docking',
      fidelity: 'adapted',
      adaptation: 'the glow on every service box stands for every service passing its healthcheck; spa-server has no volume yet glows too (FINDING F5: the script glows them together after ALL volumes dock, not one per volume)',
      source: 'compose.yaml: healthchecks and depends_on condition service_healthy',
      rules: [
        { on: { datum: 'all-services-ready' }, do: [
          { acknowledge: { targets: ['keycloak'], duration: '@acknowledge' } },
        ] },
        // FINDING F6: the format had no fade-out action. The script's timer starts when
        // docking completes, which is 700 ms before this trigger fires, so 2000 - 700.
        { on: { datum: 'all-services-ready' }, do: [
          { hide: ['init-containers'], after: 1300, duration: '@initFade' },
        ] },
      ],
    },

    // --------------------------------------------------------- logging-client
    {
      name: 'logging-client-connect', lane: 'logging-client', phase: 'connect',
      fidelity: 'faithful', source: 'NATS INFO / CONNECT / +OK handshake (client connects with verbose: true)',
      rules: [
        { on: { datum: 'all-services-ready' }, do: [
          { reveal: ['broker-logging'] },
          { narrate: 'Broker sends a NATS INFO request to the logging client' },
          { move: { asset: 'natsInfoRequest', channel: 'broker-logging', direction: 'forward', duration: '@handshakeLeg' } },
        ] },
        { on: { arrival: { channel: 'broker-logging', direction: 'forward', asset: 'natsInfoRequest' } }, do: [
          { narrate: 'Logging client responds with a signed NATS CONNECT request' },
          { move: { asset: 'natsConnectRequest', channel: 'broker-logging', direction: 'return', duration: '@handshakeLeg' } },
        ] },
        { on: { arrival: { channel: 'broker-logging', direction: 'return', asset: 'natsConnectRequest' } }, do: [
          { narrate: 'Broker sends OK to the logging client' },
          { move: { asset: 'natsOk', channel: 'broker-logging', direction: 'forward', duration: '@handshakeLeg' } },
        ] },
      ],
    },
    {
      name: 'logging-client-traffic', lane: 'logging-client', phase: 'steady',
      fidelity: 'adapted',
      adaptation: 'the 3-second cadence is chosen for legibility, not the application\'s real publish rate',
      source: 'logging client publishing over its NATS connection',
      rules: [
        { on: { datum: 'logging-client-authenticated' }, do: [
          { repeat: { every: '@traffic', do: [
            { move: { asset: 'payload', channel: 'broker-logging', direction: 'return' } },
          ] } },
        ] },
        // FINDING F9: a guard. Core NATS only delivers to a subscriber connected at that
        // moment, so until the browser is authenticated the message has nowhere to go.
        // This lane's move on `broker-browser` shares that channel with the user-session
        // lane (overlay F2).
        { on: { arrival: { channel: 'broker-logging', direction: 'return', asset: 'payload' } },
          when: { datum: 'browser-authenticated' },
          do: [ { move: { asset: 'payload', channel: 'broker-browser', direction: 'forward' } } ] },
      ],
    },

    // ----------------------------------------------------------- auth-callout
    {
      name: 'auth-callout-connect', lane: 'auth-callout', phase: 'connect',
      fidelity: 'faithful', source: 'oidc-auth-callout repo, cmd/oidc-auth-callout/main.go: the service connects to NATS with its own credentials',
      rules: [
        { on: { datum: 'all-services-ready' }, do: [
          { reveal: ['broker-auth-callout'] },
          { narrate: 'Broker sends a NATS INFO request to auth-callout' },
          { move: { asset: 'natsInfoRequest', channel: 'broker-auth-callout', direction: 'forward', duration: '@handshakeLeg' } },
        ] },
        { on: { arrival: { channel: 'broker-auth-callout', direction: 'forward', asset: 'natsInfoRequest' } }, do: [
          { narrate: 'auth-callout responds with a signed NATS CONNECT request' },
          { move: { asset: 'natsConnectRequest', channel: 'broker-auth-callout', direction: 'return', duration: '@handshakeLeg' } },
        ] },
        { on: { arrival: { channel: 'broker-auth-callout', direction: 'return', asset: 'natsConnectRequest' } }, do: [
          { narrate: 'Broker sends OK to auth-callout' },
          { move: { asset: 'natsOk', channel: 'broker-auth-callout', direction: 'forward', duration: '@handshakeLeg' } },
        ] },
      ],
    },

    // ----------------------------------------------------------- user-session
    {
      // FINDING F19: was tagged adapted, carrying a comment describing the simplification that
      // actually lived in bff-sign-in (now fixed there). This sequence's own steps — anonymousRequest,
      // the /auth/login redirect, the sign-in form request, the login page being served — always
      // matched the script exactly; there was nothing to simplify here.
      name: 'bff-login-form', lane: 'user-session', phase: 'request-login-form',
      fidelity: 'faithful',
      source: 'spa-server/server.js: /auth/login; spa-server/public/gateways/callout-pop-zero-permission-gateway.js',
      rules: [
        { on: { gesture: 'browser' }, do: [
          { hint: { node: 'browser', text: '' } },
          { narrate: 'Browser navigates to spa-server /auth/login' },
          { reveal: ['spa-browser'] },
          { move: { asset: 'anonymousRequest', channel: 'spa-browser', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'spa-browser', direction: 'return', asset: 'anonymousRequest' } }, do: [
          { narrate: 'spa-server generates the PKCE verifier and state, keeps them in memory with an httpOnly binding cookie, and redirects the browser to Keycloak' },
          { move: { asset: 'redirect', channel: 'spa-browser', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'spa-browser', direction: 'forward', asset: 'redirect' } }, do: [
          { narrate: 'Browser requests sign-in form' },
          { reveal: ['browser-keycloak'] },
          { move: { asset: 'anonymousRequest', channel: 'browser-keycloak', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'browser-keycloak', direction: 'forward', asset: 'anonymousRequest' } }, do: [
          { narrate: 'Keycloak serves its login page to the browser' },
          { move: { asset: 'pageServe', channel: 'browser-keycloak', direction: 'return' } },
        ] },
        { on: { datum: 'login-page-served' }, do: [
          { hint: { node: 'browser', text: 'Click to submit login form' } },
        ] },
      ],
    },
    {
      // FINDING F19: this used to be adapted/simplified (Keycloak "directly" returning tokens). It's
      // faithful now: the redirect + spa-server's own /auth/callback code exchange are both modeled,
      // matching Lab 2's callout-gateway.js pattern exactly (same channel roles: browser<->Keycloak
      // for the redirect, spa-server<->Keycloak for the exchange).
      name: 'bff-sign-in', lane: 'user-session', phase: 'sign-in',
      fidelity: 'faithful',
      source: "spa-server/public/gateways/callout-pop-zero-permission-gateway.js (mirrors callout-gateway.js's ch2/ch4/ch6 pattern); spa-server/server.js: /auth/callback",
      rules: [
        { on: { gesture: 'browser' }, do: [
          { hint: { node: 'browser', text: '' } },
          { narrate: 'Browser submits sign-in form' },
          { move: { asset: 'signInRequest', channel: 'browser-keycloak', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'browser-keycloak', direction: 'forward', asset: 'signInRequest' } }, do: [
          { narrate: 'Keycloak authenticates the user and redirects the browser back to spa-server with an authorization code' },
          { move: { asset: 'redirect', channel: 'browser-keycloak', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'browser-keycloak', direction: 'return', asset: 'redirect' } }, do: [
          { narrate: 'Browser follows the redirect and sends the authorization code and state to spa-server (/auth/callback)' },
          { move: { asset: 'tokenExchange', channel: 'spa-browser', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'spa-browser', direction: 'return', asset: 'tokenExchange' } }, do: [
          { reveal: ['spa-keycloak'] },
          { narrate: "spa-server checks the state and binding cookie, then exchanges the code (with its stored PKCE verifier) for tokens at Keycloak" },
          { move: { asset: 'tokenExchange', channel: 'spa-keycloak', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'spa-keycloak', direction: 'forward', asset: 'tokenExchange' } }, do: [
          { narrate: 'Keycloak responds with ID, Access and Refresh Token JWTs' },
          { move: { asset: 'tokenResponse', channel: 'spa-keycloak', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'spa-keycloak', direction: 'return', asset: 'tokenResponse' } }, do: [
          { narrate: 'spa-server stores the tokens in an httpOnly session cookie and redirects the browser back to the app' },
          // FINDING F19: named `appRedirect`, not `redirect` — the real script reuses the literal string
          // 'redirect' for both this and the earlier leg, disambiguated there by a JS boolean flag
          // (!loginRedirectReceived). Arrival triggers here are scoped by lane only, not lane+phase
          // (reference-implementation/renderers/anime-svg/interpreter.js's arrived()), so two rules in
          // this same lane can't share one trigger tuple — a distinct asset name does the same job
          // declaratively. Visually identical to `redirect` (diagram-shared.js: same triangle, same fill).
          { move: { asset: 'appRedirect', channel: 'spa-browser', direction: 'forward' } },
        ] },
        { on: { datum: 'oidc-authenticated' }, do: [
          { hint: { node: 'browser', text: 'Initiate Session' } },
        ] },
      ],
    },
    {
      // UMA addition changed this from faithful to adapted: the real signing service only runs the
      // Protection API round trip below when a LATER identity-mint call names a UMA subject
      // (dpop-zero-permission-user-signing-service/main.go's handleIdentity, req.UMASubjects —
      // populated only after a live subscribe/publish denial, not on this first mint). This diagram
      // instead triggers the whole chain off the browser's one existing connect request, so the grant
      // and the connect are a single flow, per explicit instruction, rather than a connect-deny-reconnect
      // round trip modeling a dynamic subject field and a denial event.
      name: 'key-bound-jwt-issuance', lane: 'user-session', phase: 'initiate-session',
      fidelity: 'adapted',
      adaptation: 'folds the UMA Protection API round trip (normally a later, denial-triggered re-mint) into this one identity-mint call; ensureResource (a resource lookup, and a create only the first time a subject is ever asked for) is folded into the same visible round trip as mintTicket, since both are PAT-authenticated Protection API calls and ensureResource\'s own two-call shape (GET then, only if not found, POST) is an idempotency detail, not a milestone a viewer needs to see',
      source: 'spa-server/server.js: /api/secure/zero-permission-user-identity; dpop-zero-permission-user-signing-service/main.go: handleIdentity; oidc-auth-callout/umaticket/client.go: RequestingPartyToken, pat, ensureResource, mintTicket, exchangeTicket',
      rules: [
        { on: { gesture: 'browser' }, do: [
          { hint: { node: 'browser', text: '' } },
          { narrate: 'Browser initiates the session: generates a non-extractable Ed25519 key pair and sends only the public key to spa-server' },
          { move: { asset: 'publicKey', channel: 'spa-browser', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'spa-browser', direction: 'return', asset: 'publicKey' } }, do: [
          { narrate: 'spa-server relays the public key and the access token to the dpop-zero-permission-user-signing-service' },
          { reveal: ['spa-signing'] },
          { move: { asset: 'authenticatedRequest', channel: 'spa-signing', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'spa-signing', direction: 'forward', asset: 'authenticatedRequest' } }, do: [
          { narrate: "dpop-zero-permission-user-signing-service re-verifies the access token against Keycloak's public signing keys, then requests a Protection API token (PAT) for its own service account, eventbusdpop, authenticated with its client ID and secret, to seek a UMA permission for the requested subject" },
          { reveal: ['signing-keycloak'] },
          { move: { asset: 'protectionClientCredentials', channel: 'signing-keycloak', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'signing-keycloak', direction: 'forward', asset: 'protectionClientCredentials' } }, do: [
          { narrate: 'Keycloak grants the PAT' },
          { move: { asset: 'protectionAccessToken', channel: 'signing-keycloak', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'signing-keycloak', direction: 'return', asset: 'protectionAccessToken' } }, do: [
          { narrate: "Authenticated with the PAT, the signing service registers the subject's Keycloak resource (if this is the first time it's been asked for) and mints a permission ticket covering it" },
          { move: { asset: 'authenticatedRequest', channel: 'signing-keycloak', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'signing-keycloak', direction: 'forward', asset: 'authenticatedRequest' } }, do: [
          { narrate: 'Keycloak mints the permission ticket' },
          { move: { asset: 'permissionTicket', channel: 'signing-keycloak', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'signing-keycloak', direction: 'return', asset: 'permissionTicket' } }, do: [
          { narrate: "Authenticated as the browser's own user (its OIDC access token as the bearer, not the PAT), the signing service exchanges the ticket for a Requesting Party Token (RPT)" },
          { move: { assets: ['authenticatedRequest', 'permissionTicket'], channel: 'signing-keycloak', direction: 'forward', box: true } },
        ] },
        { on: { arrival: { channel: 'signing-keycloak', direction: 'forward', assets: ['authenticatedRequest', 'permissionTicket'] } }, do: [
          { narrate: "Keycloak's policy evaluation grants (or denies) the subject and returns the RPT" },
          { move: { asset: 'requestingPartyToken', channel: 'signing-keycloak', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'signing-keycloak', direction: 'return', asset: 'requestingPartyToken' } }, do: [
          { narrate: "The signing service seals the RPT as a uma-rpt tag, encrypts the access token with auth-callout's curve key so only auth-callout can read it, then signs a zero-permission NATS user JWT naming the public key and carrying both claims, expiring when the access token does, with its role-scoped signing key" },
          { move: { asset: 'zpJwtWithRpt', channel: 'spa-signing', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'spa-signing', direction: 'return', asset: 'zpJwtWithRpt' } }, do: [
          { narrate: 'spa-server relays the zero-permission JWT, with the encrypted access token and the UMA RPT inside, to the browser' },
          { move: { asset: 'zpJwtWithRpt', channel: 'spa-browser', direction: 'forward' } },
        ] },
        { on: { datum: 'zero-permission-jwt-held' }, do: [
          { hint: { node: 'browser', text: 'Click to Subscribe' } },
        ] },
      ],
    },
    {
      // Adapted: the authorization response reuses the natsConnectRequest asset. Depicts the account
      // configured for UMA "introspect" (umaintrospectmapper), not "embedded" (umamapper): the same
      // lab, and the same sealed uma-rpt tag, can be read either way, per account, from
      // manifest.json's own uma.type — this sequence shows the one that makes a live call to
      // Keycloak at CONNECT time.
      name: 'authorization-delegation', lane: 'user-session', phase: 'subscribe',
      fidelity: 'adapted',
      adaptation: 'the authorization response reuses the natsConnectRequest asset (open padlock with key) as a stand-in for the signed authorization response',
      source: 'oidc-auth-callout repo, calloutresponder/calloutresponder.go: Respond ($SYS.REQ.USER.AUTH); umaintrospectmapper/mapper.go (Mapper.Subjects); umaticket/client.go (IntrospectRPT)',
      rules: [
        { on: { gesture: 'browser' }, do: [
          { hint: { node: 'browser', text: '' } },
          { reveal: ['broker-browser'] },
          { narrate: 'Broker sends a NATS INFO request to the browser' },
          { move: { asset: 'natsInfoRequest', channel: 'broker-browser', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'broker-browser', direction: 'forward', asset: 'natsInfoRequest' } }, do: [
          { narrate: "Browser signs the broker's nonce with its own private key and responds with a CONNECT request carrying the zero-permission NATS user JWT, which contains the OIDC access token and a UMA RPT, both sealed in at mint time" },
          // FINDING F18 (superseded): this leg used to be a composite crawler (core/descriptor.md §3.1) of the
          // JWT and the bare access token. The access token (and now the RPT) are encrypted/sealed claims
          // inside the JWT, so the CONNECT frame carries one artifact, drawn as the single zpJwtWithRpt icon.
          { move: { asset: 'zpJwtWithRpt', channel: 'broker-browser', direction: 'return' } },
        ] },
        // FINDING F14: the descriptor states a precondition the script never checks: the
        // delegation needs auth-callout to be authenticated first. The script would
        // delegate even if it were not, so this descriptor is STRICTER than the code.
        { on: { arrival: { channel: 'broker-browser', direction: 'return', asset: 'zpJwtWithRpt' } },
          when: { datum: 'auth-callout-authenticated' },
          do: [
            { narrate: 'Broker delegates the decision to auth-callout, forwarding the ZP User JWT' },
            { move: { asset: 'zpJwtWithRpt', channel: 'broker-auth-callout', direction: 'forward' } },
          ] },
        { on: { arrival: { channel: 'broker-auth-callout', direction: 'forward', asset: 'zpJwtWithRpt' } }, do: [
          { narrate: "auth-callout decrypts the access token with its curve private key, re-verifies it against Keycloak's public signing keys, and maps realm and roles to permissions" },
          { narrate: "It also opens the uma-rpt tag, recovering the opaque RPT, and sends it to Keycloak's Protection API introspection endpoint to resolve what it actually grants" },
          { reveal: ['authcallout-keycloak'] },
          { move: { asset: 'requestingPartyToken', channel: 'authcallout-keycloak', direction: 'forward' } },
        ] },
        { on: { arrival: { channel: 'authcallout-keycloak', direction: 'forward', asset: 'requestingPartyToken' } }, do: [
          { narrate: "Keycloak's Protection API confirms the RPT is active and returns its resolved permissions" },
          { move: { asset: 'rptPermissions', channel: 'authcallout-keycloak', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'authcallout-keycloak', direction: 'return', asset: 'rptPermissions' } }, do: [
          { narrate: "auth-callout maps the returned permissions' resource and scope to the extra NATS subject" },
          { acknowledge: { targets: ['auth-callout'], duration: '@acknowledge' } },
          { narrate: 'auth-callout mints and returns a NATS user JWT to the broker, which retains it, connection-scoped' },
          { move: { asset: 'natsConnectRequest', channel: 'broker-auth-callout', direction: 'return' } },
        ] },
        { on: { arrival: { channel: 'broker-auth-callout', direction: 'return', asset: 'natsConnectRequest' } }, do: [
          { narrate: 'Broker accepts the authorization response and sends OK to the browser' },
          { move: { asset: 'natsOk', channel: 'broker-browser', direction: 'forward' } },
        ] },
        { on: { datum: 'browser-authenticated' }, do: [
          { hint: { node: 'browser', text: 'Click to Send' } },
        ] },
      ],
    },
    {
      name: 'browser-publish', lane: 'user-session', phase: 'interactive',
      fidelity: 'faithful', source: 'core NATS publish, delivered only to connected subscribers',
      rules: [
        { on: { gesture: 'browser' }, do: [
          { move: { asset: 'payload', channel: 'broker-browser', direction: 'return' } },
        ] },
        // The relay to the logging client: this lane's move on `broker-logging` shares
        // that channel with the logging-client lane (overlay F2).
        { on: { arrival: { channel: 'broker-browser', direction: 'return', asset: 'payload' } }, do: [
          { move: { asset: 'payload', channel: 'broker-logging', direction: 'forward' } },
        ] },
      ],
    },
  ],

  // FINDING F2 (resolved — see validatorExceptions below): three channels carry different assets
  // from two lanes each, which is structurally an escalation (identical `payload`s are exempt).
  // `conflicts` lists the asset pairs that differ, so the reasoning below is checkable against them.
  overlays: [
    { channel: 'broker-browser', lanes: ['user-session', 'logging-client'], precedence: 'unresolved',
      conflicts: [['payload (logging-client)', 'natsInfoRequest (user-session)'], ['payload (logging-client)', 'zpJwtWithRpt (user-session)'], ['payload (logging-client)', 'natsOk (user-session)']] },
    { channel: 'broker-logging', lanes: ['logging-client', 'user-session'], precedence: 'unresolved',
      conflicts: [['natsInfoRequest (logging-client)', 'payload (user-session)'], ['natsConnectRequest (logging-client)', 'payload (user-session)'], ['natsOk (logging-client)', 'payload (user-session)']] },
    // `auth-callout-authenticated` — same reasoning gap as broker-browser above.
    { channel: 'broker-auth-callout', lanes: ['auth-callout', 'user-session'], precedence: 'unresolved',
      conflicts: [['natsInfoRequest (auth-callout)', 'zpJwtWithRpt (user-session)'], ['natsConnectRequest (auth-callout)', 'zpJwtWithRpt (user-session)'], ['natsOk (auth-callout)', 'zpJwtWithRpt (user-session)'], ['natsInfoRequest (auth-callout)', 'natsConnectRequest (user-session)'], ['natsOk (auth-callout)', 'natsConnectRequest (user-session)']] },
  ],

  // FINDING F2, resolved (FINDINGS.md section D2) for the FIRST connect's assets: all three are
  // verified temporally separated, not arbitrarily ranked. `broker-browser` was airtight for them —
  // the logging-client relay is causally guarded on `browser-authenticated`, which at the time was the
  // last user-session move on that channel. `broker-logging` and `broker-auth-callout` rely on
  // realistic timing rather than a causal guard: each conflicting lane's own one-time CONNECT handshake
  // is automatic and fires within seconds of setup, while user-session's reuse of the same channel
  // requires the viewer to click through several user-paced phases first — not a formal guarantee, but
  // not invented either, so a manufactured `when` guard to force one would misrepresent the real script.
  validatorExceptions: [
    { check: 'overlay', channel: 'broker-browser', reason: 'temporallySeparated' },
    { check: 'overlay', channel: 'broker-logging', reason: 'temporallySeparated' },
    { check: 'overlay', channel: 'broker-auth-callout', reason: 'temporallySeparated' },
  ],
};
