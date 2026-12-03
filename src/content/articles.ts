import type { Post } from '../types/post';

/** Static published notes (shown alongside Supabase posts). */
export const STATIC_POSTS: Post[] = [
  {
    id: 'static-os-process-scheduling',
    title: 'Process scheduling: what the OS is actually deciding',
    excerpt:
      'A straight pass through what a scheduler does — ready queues, preemption, and why “my process is slow” is often a scheduling story, not a CPU story.',
    category: 'systems',
    status: 'published',
    created_at: '2026-08-14T00:00:00.000Z',
    updated_at: '2026-08-14T00:00:00.000Z',
    content: `
<p>When people say “the OS runs my program,” they usually mean the scheduler. Your code does not own the CPU. It gets slices of time, and the kernel decides who gets the next one.</p>

<p>At a high level, a process (or thread) sits in a small set of states: <strong>running</strong> on a core, <strong>ready</strong> waiting for a core, or <strong>blocked</strong> waiting on I/O, a lock, a timer, or some other event. Scheduling is the policy that picks the next ready process when a core becomes free — or when the current one has used up its turn.</p>

<h2>What the scheduler is optimizing for</h2>

<p>There is no single “correct” scheduler. Different goals fight each other:</p>
<ul>
  <li><strong>Throughput</strong> — finish more work per unit time.</li>
  <li><strong>Latency / response time</strong> — make interactive work feel snappy.</li>
  <li><strong>Fairness</strong> — don’t starve anyone forever.</li>
  <li><strong>Utilization</strong> — keep cores busy when there is ready work.</li>
</ul>
<p>A batch job and a text editor want different things. The OS has to encode that somehow — priorities, nice values, realtime classes, or multi-level feedback queues that promote interactive work and demote CPU hogs.</p>

<h2>Preemption is the interesting part</h2>

<p>In a cooperative world, a process runs until it yields. Modern general-purpose systems are mostly <strong>preemptive</strong>: a timer interrupt fires, the kernel runs, and it may switch you out mid-thought. That single idea is why “I wrote a tight loop” can freeze a machine without preemption, and why with preemption it usually only makes <em>your</em> process slow while others still get airtime.</p>

<p>A context switch is not free. The kernel saves registers, may switch address spaces, warms caches for the next process, and resumes. Too much switching wastes cycles; too little switching makes the system feel stuck. Time slices and priorities are knobs on that tradeoff.</p>

<h2>I/O-bound vs CPU-bound</h2>

<p>This is the part that changed how I debug “slow.”</p>
<p>A <strong>CPU-bound</strong> process wants the core. A <strong>I/O-bound</strong> process spends most of its life blocked — waiting on disk, network, or a mutex. Schedulers often favor processes that block often: when they wake up, give them the CPU quickly so they can issue the next I/O and go back to sleep. That improves interactive feel without hurting long-running compute as much as you’d think.</p>
<p>So when something feels stuck, ask: is it not getting scheduled, or is it scheduled but blocked? Those are different bugs. One is a priority / contention / runaway-neighbor problem. The other is waiting on a resource you haven’t instrumented yet.</p>

<h2>Why this matters when you build systems</h2>

<p>You don’t need to implement CFS to ship an API. You do need the model:</p>
<ul>
  <li>Concurrency is not unlimited parallelism — ready work queues behind finite cores.</li>
  <li>“Slow” might mean starved, blocked, or thrashing under too many runnable threads.</li>
  <li>Thread pools, worker counts, and async I/O are application-level answers to the same question the OS already answers: <em>who runs next, and who waits?</em></li>
</ul>
    <p>Once that clicks, a lot of backend tuning stops feeling like folklore and starts feeling like scheduling with extra steps.</p>
`.trim(),
  },
  {
    id: 'static-btree-implementation',
    title: 'B-tree implementation: headers, high keys, and the rest',
    excerpt:
      'The moving parts of a B-tree page — headers, rightmost pointers, high keys, overflow pages, right-only appends, bulk loading, and defragmentation.',
    category: 'backend',
    status: 'published',
    created_at: '2026-11-23T01:57:00.000Z',
    updated_at: '2026-11-23T01:57:00.000Z',
    content: `
<h2>Page header</h2>

<p>Every page starts with a header. It stores the information the database needs for navigation, implementation, and maintenance — the page type, how much space is free, how many keys it holds, and where the child pointers live.</p>

<h2>Rightmost pointers</h2>

<p>In a B-tree, <em>n</em> keys come with <em>n + 1</em> child pointers. Two of them are the extremes: the leftmost and the rightmost.</p>
<p>The middle nodes tell us which values fall between the keys. The leftmost pointer points to values less than or equal to the first key. The rightmost pointer points to values greater than the last key — the extreme right child, which holds everything beyond the final key in the node.</p>

<h2>High keys</h2>

<p>Take a middle node holding <code>[35, 40, 45, 50, 55]</code>. When the node splits in two, the parent also has to be updated. But before that update lands, a reader could still target the old address and miss the key it is looking for.</p>
<p>To handle that window, we store the <strong>high key</strong> (45) in the original node — the one that keeps <code>[35, 40]</code> — along with a reference to the new right node. Even if a reader arrives at the old address, the high key tells it that the value it wants now lives in the next node.</p>

<h2>Overflow pages</h2>

<p>When a page has some free space but a record is larger than what is left, the database stores part of the record in the original page and the rest in <strong>overflow pages</strong>. The original page keeps a pointer into the overflow chain. Overflow pages have a limited capacity too, so the chain can keep going.</p>

<h2>Root to leaf</h2>

<p>To locate a key or record, we start at the root and walk down to the leaf, following child pointers at each level.</p>

<h2>Right-only appends</h2>

<p>The idea behind right-only appends is to insert new keys using monotonically increasing values. If primary keys keep growing, insertions follow a predictable pattern and always land in the rightmost leaf. The database can lean on that pattern for further optimization instead of treating every insert like an arbitrary one.</p>

<h2>Rebalancing</h2>

<p>Some B-tree implementations postpone splits and merges. <strong>Rebalancing</strong> is the process of restoring structural balance when nodes become too full or too empty. A node cannot stay underfull or overfull for long, because that violates the B-tree&rsquo;s occupancy rules.</p>

<h2>Bulk loading</h2>

<p>A normal insert traverses the tree, splits nodes, moves keys, and builds the tree one record at a time. Now imagine inserting a million records that way.</p>
<p><strong>Bulk loading</strong> reads the data, sorts it, fills the leaf pages directly, then builds the parent levels step by step. The database never does a full root-to-leaf walk for every record. That is the difference.</p>

<h2>Defragmentation</h2>

<p>When records are deleted, the database does not automatically reclaim that empty space by shuffling existing data around. The space becomes fragmented.</p>
<p><strong>Defragmentation</strong> makes the free space contiguous again. It reorganizes records so the available space can be used as a whole rather than in scattered chunks — which is what makes room for larger records.</p>
`.trim(),
  },
  {
    id: 'static-transaction-recovery-buffers',
    title: 'Transaction processing and recovery: buffer management',
    excerpt:
      'How the buffer pool sits between disk and memory — cache semantics, dirty pages, eviction, and the page-replacement algorithms that decide what goes.',
    category: 'backend',
    status: 'published',
    created_at: '2026-11-25T02:44:00.000Z',
    updated_at: '2026-11-25T02:44:00.000Z',
    content: `
<p>Transaction processing and recovery breaks into three stages: <strong>buffer management</strong>, <strong>recovery</strong>, and <strong>concurrency control</strong>. This note is about the first one.</p>

<h2>Buffer management</h2>

<p>Buffer management is the process of managing data movement between disk and memory. Disk is the persistent storage; the faster main memory (RAM) gives quicker access. The job is to keep the relationship between the two consistent.</p>

<h2>Cache semantics</h2>

<p>When data is loaded into memory, it carries certain semantics — how the page can be accessed and how it is being called.</p>
<p>A page is loaded into memory to serve a request. We first check whether the data is already loaded. If not, we bring the page in using its logical and physical address so it can be read.</p>
<p>If the copy in memory is modified, the page is flagged as <strong>dirty</strong>. That means the modification has to be flushed so memory and persistent storage stay in sync.</p>

<h2>Cache eviction</h2>

<p>When data is evicted, the eviction policy has to consider whether the page needs to be flushed. If flushing happened on every eviction, performance would suffer — writing to disk is expensive.</p>
<p>But durability still has to hold. If a modified page is never written back and the connection drops, those changes are lost. That is exactly the gap WAL (Write-Ahead Logging) fills: it lets us recover changes when a clean flush did not happen in time.</p>

<h2>Page replacement</h2>

<p>Page replacement is about which page to evict when the buffer pool is full. There is no single right answer — the strategy depends on which pages are likely to be accessed again. Common choices:</p>
<ul>
  <li><strong>FIFO</strong> (First In, First Out) — removes the page that entered memory first.</li>
  <li><strong>LRU</strong> (Least Recently Used) — removes the page that has gone the longest without being accessed.</li>
  <li><strong>LFU</strong> (Least Frequently Used) — removes the page that has been accessed the fewest times.</li>
</ul>
`.trim(),
  },
  {
    id: 'static-clock-page-replacement',
    title: 'The clock page-replacement algorithm',
    excerpt:
      'A second-chance sweep through the buffer pool: reference bits, the clock hand, and why an evicted page sometimes gets to stay a little longer.',
    category: 'backend',
    status: 'published',
    created_at: '2026-11-26T22:14:00.000Z',
    updated_at: '2026-11-26T22:14:00.000Z',
    content: `
<p>The clock algorithm is a page-replacement strategy used at eviction time, when memory is full and one page has to leave to make room for another.</p>

<p>It works like a clock. Each page carries a <strong>reference bit</strong> (R) that says whether it has been accessed recently. The hand sweeps around the pages, giving recently used pages a second chance before evicting anything.</p>

<h2>An example</h2>

<p>Suppose memory holds four pages: <code>A (r=1)</code>, <code>B (r=1)</code>, <code>C (r=0)</code>, <code>D (r=1)</code>. We need to bring in <code>E</code>, so the eviction pass starts.</p>
<p>The hand reaches A. It was recently accessed, so we clear its bit to 0 and give it another chance. Same for B and D. Then it reaches C, whose bit is already 0 — its chances are over, so C is evicted and E takes its slot.</p>

<h2>The edge case</h2>

<p>After that eviction, A, B and D have all been recently accessed and now read as 0. If we need to add yet another page, the sweep continues from where the hand stopped: it checks D, sees 0, and evicts it. Then the hand moves on to A.</p>
<p>The important detail: the pointer stays where it is after an eviction. It does not jump back to the start — it just keeps sweeping around the ring.</p>
`.trim(),
  },
  {
    id: 'static-wal-recovery',
    title: 'Recovery in database internals: how WAL brings you back',
    excerpt:
      'What happens after a crash: the write-ahead log, log sequence numbers, page LSNs, and the check that decides whether to roll forward.',
    category: 'backend',
    status: 'published',
    created_at: '2026-11-27T15:34:00.000Z',
    updated_at: '2026-11-27T15:34:00.000Z',
    content: `
<p>Databases have an interesting way of recovering at the moments systems become vulnerable — power cuts, dropped connections, server failures.</p>

<p>The trick is that a transaction is written to the <strong>WAL</strong> (write-ahead log) before it is committed. The log is the record of intent; the data pages can lag behind it.</p>

<h2>What happens on restart</h2>

<p>If the database crashes mid-transaction, it reads the WAL when it comes back up. It discovers what was committed through the <strong>LSN</strong> (log sequence number).</p>
<p>The recovery process matches the WAL against the <strong>pageLSN</strong> stored on each page to check whether the corresponding change already made it to disk. If it did, recovery moves forward. If the commit state in the log and the page do not agree, the database runs recovery to bring them back in sync.</p>

<p>In short: the log tells you what was meant to happen, the page tells you what actually happened, and the LSN comparison tells you where to pick up.</p>
`.trim(),
  },
  {
    id: 'static-rnn-to-transformer',
    title: 'AI before Attention Is All You Need',
    excerpt:
      'Before attention, models read tokens one at a time and squeezed context into a hidden state. Self-attention dropped the queue and let tokens look at each other directly.',
    category: 'retrieval',
    status: 'published',
    created_at: '2026-11-30T01:27:00.000Z',
    updated_at: '2026-11-30T01:27:00.000Z',
    content: `
<p>Before the transformer paper — <a href="https://arxiv.org/abs/1706.03762" target="_blank" rel="noopener noreferrer">Attention Is All You Need</a> — we trained neural networks with recurrence. For sequential data — analysis, text generation — the output of the previous token is needed to produce the next one. Just like a factorial, each step depends on the one before it.</p>

<p>In an RNN the chain looks like <code>h1 → h2 → h3 → h4</code>. You cannot compute the next hidden state until you have computed the previous one.</p>

<h2>Why word order matters to an RNN</h2>

<p>&ldquo;cat is on the dog&rdquo; and &ldquo;dog is on the cat&rdquo; are different sentences. An RNN reads one token at a time, so the hidden state is updated sequentially as each word goes in. Order is baked into the process.</p>
<p>That sequence also carries the cost: the model compresses everything it has seen into a hidden state, which makes training slow and tends to forget long-range context.</p>

<h2>What the transformer changed</h2>

<p>After the transformer paper, the strict flow of sequence was dropped. The focus moved to <strong>self-attention</strong>. All token embeddings can be processed together through attention.</p>
<p>Each token attends to every other token directly, without waiting for a hidden state to be handed down. That enables parallel processing, because each token&rsquo;s output does not depend on the previous state being computed first.</p>

<p>That paper changed how we train large language models.</p>
`.trim(),
  },
  {
    id: 'static-btree-variants',
    title: 'B-tree variants: copy-on-write and lazy trees',
    excerpt:
      'Same reads, writes, sibling handling, and node management — different operational tradeoffs. How copy-on-write and lazy trees change what a write costs.',
    category: 'backend',
    status: 'published',
    created_at: '2026-12-03T00:33:00.000Z',
    updated_at: '2026-12-03T00:33:00.000Z',
    content: `
<p>B-tree variants share the same basic reads, writes, updates, sibling-node handling, and node management. What differs is how they perform those operations.</p>
<p>Each variant is designed for a specific category of work and a specific flow of the database.</p>

<h2>Copy-on-write B-trees</h2>

<p>Copy-on-write B-trees are immutable. Immutability here does not mean the data can never change — it means an existing page is never modified in place.</p>
<p>For every transaction, the tree creates a new copy of the affected path, modifies the copy, and updates the references to point at the new page. Readers holding the old pages keep seeing a consistent snapshot.</p>

<h2>Lazy trees</h2>

<p>The idea behind lazy trees is that not every expensive update needs to be reflected in the database immediately. Some transactions should defer merging, splitting, and other structural work — creating a record in a leaf page, for example.</p>
<p>Lazy trees use in-memory buffers to hold page updates temporarily, avoiding an immediate rewrite of the page and reconciling later. Remove that buffer and every update would modify the page directly, potentially increasing the database&rsquo;s I/O. Instead, we buffer the update and apply it later.</p>

<h2>Reading a value that is still buffered</h2>

<p>What if someone asks for an updated value from the physical page while it is still sitting in the buffer?</p>
<p>Take <code>A = [10, 20, 30, 40]</code> and suppose 30 is updated to 35, still buffered. The database locates the relevant page, finds the pending update in the buffer, and returns 35. It does not need to rewrite the page just to serve that read.</p>
`.trim(),
  },
];
