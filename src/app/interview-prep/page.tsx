"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { database } from '@/lib/database';
import Header from '@/components/Header';
import { 
  BookOpen, 
  Award, 
  CheckCircle2, 
  PlayCircle, 
  ChevronLeft, 
  CheckCircle,
  HelpCircle,
  Eye,
  EyeOff,
  ChevronRight,
  BookOpenCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Guide {
  id: number;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const GUIDES: Guide[] = [
  { id: 1, title: "System Design Fundamentals", icon: BookOpen, color: "text-indigo-500 bg-indigo-50" },
  { id: 2, title: "Data Structures Intensive", icon: Award, color: "text-purple-500 bg-purple-50" },
  { id: 3, title: "Algorithms Masterclass", icon: PlayCircle, color: "text-blue-500 bg-blue-50" },
  { id: 4, title: "Database Architecture", icon: BookOpen, color: "text-emerald-500 bg-emerald-50" },
  { id: 5, title: "Behavioral & Leadership", icon: CheckCircle2, color: "text-rose-500 bg-rose-50" },
  { id: 6, title: "Web Security & Authentication", icon: PlayCircle, color: "text-amber-500 bg-amber-50" },
];

interface Module {
  title: string;
  concept: string;
  flashcards: { question: string; answer: string }[];
}

const MODULE_DATA: Record<number, Module[]> = {
  1: [
    {
      title: "Client-Server & Horizontal Scaling",
      concept: "Scaling is the ability of a system to handle increased load.\n\n- **Vertical Scaling (Scaling Up)**: Adding more resources (CPU, RAM) to a single server. Limited by hardware capacity and introduces a single point of failure (SPOF).\n- **Horizontal Scaling (Scaling Out)**: Adding more servers to the network pool. Requires a Load Balancer to distribute client requests.\n\n**Architectural Flow:**\n```\n[Clients] --> [Load Balancer] --> [Web Server 1]\n                              --> [Web Server 2]\n                              --> [Web Server 3]\n```",
      flashcards: [
        { question: "What is a Single Point of Failure (SPOF)?", answer: "A part of a system that, if it fails, will stop the entire system from working. SPOFs are eliminated by adding redundancy and load balancers." },
        { question: "How does horizontal scaling compare to vertical scaling?", answer: "Horizontal scaling scales by adding more machines (highly resilient, cheaper commodities, practically infinite limit). Vertical scaling adds power to one machine (simple, but has strict hardware limits and causes downtime during upgrades)." }
      ]
    },
    {
      title: "Load Balancers & Algorithms",
      concept: "Load Balancers (LBs) distribute incoming application traffic across multiple backend servers to ensure high availability and reliability.\n\n**Key Load Balancing Algorithms:**\n- **Round Robin**: Requests are distributed sequentially.\n- **Least Connections**: Selects the server with the fewest active connections.\n- **IP Hash**: The client's IP address determines which server receives the request (good for session stickiness).\n- **Weighted Round Robin**: Round Robin that accounts for server capacity specifications.",
      flashcards: [
        { question: "What is the difference between Layer 4 and Layer 7 load balancing?", answer: "Layer 4 load balancing operates at the transport layer (TCP/UDP) routing packets based on IP and port without reading the message content. Layer 7 load balancing operates at the application layer (HTTP/HTTPS) routing traffic based on URL path, cookies, or headers." },
        { question: "What is Sticky Session (Session Affinity)?", answer: "A configuration where the load balancer routes all subsequent requests from a specific client to the same backend server, often implemented via cookies." }
      ]
    },
    {
      title: "Caching Strategies & Invalidation",
      concept: "A cache is a high-speed data storage layer which stores a subset of data. Caches improve read performance but introduce cache consistency challenges.\n\n**Caching Policies:**\n- **Cache-Aside (Lazy Loading)**: Application queries cache first. If a miss occurs, queries DB, updates cache, and returns.\n- **Read-Through**: Caching layer automatically queries DB on miss and caches it.\n- **Write-Through**: Updates are written to both cache and DB simultaneously.\n- **Write-Back (Write-Behind)**: Updates are written to the cache first, and queued to write to DB asynchronously.\n\n**Cache Invalidation:**\n- **TTL (Time to Live)**: Automated expiration time.\n- **LRU (Least Recently Used)**: Evicts least active data items when cache is full.",
      flashcards: [
        { question: "Explain Cache Busting / Invalidation.", answer: "The process of declaring cached data stale or incorrect and deleting/updating it to match the source of truth (DB)." },
        { question: "What are Cache Penetration, Avalanche, and Breakdown?", answer: "Penetration: Querying keys that never exist, hitting DB repeatedly. Avalanche: Many cached keys expire at once, flooding the DB. Breakdown: A high-demand key expires and multiple concurrent requests hit the DB at once." }
      ]
    },
    {
      title: "Database Sharding",
      concept: "Sharding is a database partitioning method that separates very large databases into smaller, faster, more manageable parts called shards.\n\n- **Horizontal Partitioning (Sharding)**: Splits rows of a table across multiple database engines based on a Shard Key (e.g. User ID).\n- **Vertical Partitioning**: Splits columns of a table into separate tables (e.g. keeping user profiles and payment methods separate).",
      flashcards: [
        { question: "What is a Shard Key?", answer: "A column in a table that determines how data is distributed across database instances. A good shard key distributes reads and writes evenly." },
        { question: "What is Consistent Hashing?", answer: "A distributed hashing scheme that minimizes the number of keys that need to be remapped when the database cluster size changes (adding/removing shards)." }
      ]
    },
    {
      title: "Message Queues",
      concept: "Message Queues facilitate asynchronous communication between microservices, improving decoupling, scalability, and system durability.\n\n**Components:**\n- **Producer**: Sends messages to the queue.\n- **Queue**: Stores messages until processed.\n- **Consumer**: Pulls and processes messages from the queue.\n\nPopular message brokers include RabbitMQ (AMQP push-based) and Apache Kafka (log partition pull-based).",
      flashcards: [
        { question: "Explain the difference between point-to-point and pub/sub message models.", answer: "Point-to-Point: A message is sent to a queue and processed by exactly one consumer. Pub/Sub: A publisher broadcasts messages, and all active subscribers to that topic receive copies." },
        { question: "What is backpressure?", answer: "A mechanism where a downstream system (consumer) signals to an upstream system (producer) to slow down the rate of data flow because the queue is filling up faster than it can be processed." }
      ]
    }
  ],
  2: [
    {
      title: "Arrays & Dynamic Arrays",
      concept: "Arrays store elements in contiguous memory slots, allowing O(1) random access.\n\n**Dynamic Arrays (e.g., ArrayList, Vector):**\n- Automatically resize when full.\n- Allocation strategy: typically doubles capacity when threshold is met.\n- Resizing operation is O(N) because elements are copied to a new memory block.\n- Resizing frequency is low, resulting in O(1) **amortized** insertion time complexity.",
      flashcards: [
        { question: "Why is random access in an array O(1)?", answer: "Because elements are in contiguous memory blocks. The memory address can be calculated directly: Address = BaseAddress + Index * ElementSize." },
        { question: "What is amortized time complexity?", answer: "The average time taken per operation over a worst-case sequence of operations. For dynamic arrays, resizing is O(N) but happens rarely, so the amortized cost per insertion is O(1)." }
      ]
    },
    {
      title: "Hash Tables & Collisions",
      concept: "Hash tables map keys to values using a hashing function that computes an index in an array.\n\n**Collision Resolution:**\n- **Chaining (Open Hashing)**: Each index in the array points to a linked list (or Red-Black tree in Java 8) of items mapping to the same hash.\n- **Open Addressing (Closed Hashing)**: Finds another empty index inside the array. Common techniques include:\n  - Linear Probing (checking consecutive slots: `index + 1`, `index + 2`).\n  - Quadratic Probing (checking `index + i^2`).\n  - Double Hashing (using a second hash function to calculate the step size).",
      flashcards: [
        { question: "What is Load Factor in a Hash Table?", answer: "The ratio of the number of stored elements to the total capacity of the array. Once the load factor exceeds a threshold (typically 0.75), the hash table rehashing occurs to double capacity." },
        { question: "What makes a good hash function?", answer: "It must be deterministic, run in O(1) time, and distribute keys uniformly across the array to minimize collisions." }
      ]
    },
    {
      title: "Linked Lists & Doubly Linked Lists",
      concept: "Linked lists consist of nodes containing data and references/pointers to the next node. They do not occupy contiguous memory slots.\n\n- **Singly Linked List**: Each node references the next.\n- **Doubly Linked List**: Each node references both the next and the previous nodes (enabling backward traversal and O(1) node deletion if node pointer is known).\n- **Circular Linked List**: The last node links back to the head node.",
      flashcards: [
        { question: "How do arrays and linked lists compare for insertions and deletions?", answer: "Linked lists support O(1) insertion/deletion at known positions (no elements shifting needed), but O(N) access. Arrays have O(1) access but O(N) insertions/deletions due to element shifting." },
        { question: "How do you detect a cycle in a linked list?", answer: "Using Floyd's Cycle-Finding Algorithm (Hare and Tortoise), which uses a slow pointer moving 1 step and a fast pointer moving 2 steps. If they meet, a cycle exists." }
      ]
    },
    {
      title: "Binary Trees & BSTs",
      concept: "A Tree is a hierarchical structure of nodes.\n\n- **Binary Search Tree (BST)**: For every node, left child elements are smaller, and right child elements are larger than the node.\n- **Balanced Trees (AVL, Red-Black)**: Automatically adjust heights to stay balanced, ensuring O(log N) operations.\n- **Trie (Prefix Tree)**: An ordered search tree used to store associative keys, typically strings. Nodes store individual characters.",
      flashcards: [
        { question: "What is the time complexity of searching in an unbalanced BST?", answer: "O(N) in the worst case (if tree degenerates into a linear linked list). O(log N) in the best/balanced case." },
        { question: "What traversal of a BST yields sorted elements?", answer: "In-order traversal (Left, Root, Right) visits BST elements in ascending sorted order." }
      ]
    },
    {
      title: "Heaps & Priority Queues",
      concept: "A Heap is a complete binary tree that satisfies the heap property:\n- **Max-Heap**: Parent value is >= child values.\n- **Min-Heap**: Parent value is <= child values.\n\n**Operations:**\n- **Insert**: O(log N) (bubble up)\n- **Extract Min/Max**: O(log N) (extract and bubble down)\n- **Peek**: O(1) (root retrieval)\n- **Heapify**: O(N) (building a heap from an array)",
      flashcards: [
        { question: "How is a heap usually represented in memory?", answer: "As an array. For a node at index `i`, its left child is at `2*i + 1`, right child is at `2*i + 2`, and its parent is at `(i-1)/2` (zero-indexed)." },
        { question: "What is a Priority Queue?", answer: "An abstract data type similar to a queue, but where each element has a priority. Elements with higher priority are served before lower priority elements, typically implemented with a heap." }
      ]
    }
  ],
  3: [
    {
      title: "Big O Analysis & Time Complexity",
      concept: "Big O notation describes the limiting behavior of an algorithm as input size approaches infinity.\n\n**Common Complexities (Best to Worst):**\n1. O(1) - Constant Time\n2. O(log N) - Logarithmic Time (e.g. Binary Search)\n3. O(N) - Linear Time (e.g. Single loop traversal)\n4. O(N log N) - Linearithmic Time (e.g. Merge/Quick Sort)\n5. O(N^2) - Quadratic Time (e.g. Nested loops)\n6. O(2^N) - Exponential Time (e.g. Recursive Fibonacci)\n7. O(N!) - Factorial Time (e.g. Traveling Salesman brute force)",
      flashcards: [
        { question: "What is the difference between Big O, Big Omega, and Big Theta?", answer: "Big O defines the upper bound (worst-case). Big Omega defines the lower bound (best-case). Big Theta defines the tight bound (average/exact case)." },
        { question: "What is space complexity?", answer: "The total amount of memory space required by an algorithm to run to completion, including auxiliary (extra) space and input memory." }
      ]
    },
    {
      title: "Sorting & Searching",
      concept: "Algorithms to arrange and lookup items in a collection.\n\n**Merge Sort**:\n- Divide-and-conquer strategy.\n- Splits array in half, recursively sorts halves, and merges them.\n- Time: O(N log N) in all cases. Space: O(N) auxiliary space.\n\n**Quick Sort**:\n- Selects a pivot and partitions array around it.\n- Time: O(N log N) average, O(N^2) worst case (bad pivot choice). Space: O(log N) recursion stack.\n\n**Binary Search**:\n- Searches a sorted collection by repeatedly dividing search interval in half. Time: O(log N).",
      flashcards: [
        { question: "What is a stable sorting algorithm?", answer: "A sorting algorithm is stable if it preserves the relative order of duplicate elements. Merge Sort is stable, while Quick Sort is typically unstable." },
        { question: "How does Quick Sort avoid O(N^2) worst-case performance?", answer: "By choosing pivots randomly, using the median-of-three rule, or shuffling the array prior to sorting." }
      ]
    },
    {
      title: "Sliding Window & Two Pointers",
      concept: "Optimization techniques for arrays/strings that reduce O(N^2) sub-array scans to O(N) single-pass scans.\n\n- **Two Pointers**: Using two index trackers moving in coordinating directions (e.g. checking palindromes, searching pairs in sorted arrays).\n- **Sliding Window**: Maintaining a window sub-range of elements. The window expands by moving the right pointer and contracts by moving the left pointer (e.g. finding longest substring with K distinct characters).",
      flashcards: [
        { question: "When would you use a sliding window instead of a standard loop?", answer: "When looking for contiguous subarrays or substrings that satisfy a specific condition, eliminating the need to check all combinations." },
        { question: "Describe how to find if a sorted array has two numbers adding to X in O(N) time.", answer: "Place one pointer at index 0 and another at array.length - 1. Calculate sum. If sum < X, increment left pointer. If sum > X, decrement right pointer. Repeat until pointers meet." }
      ]
    },
    {
      title: "Dynamic Programming (DP)",
      concept: "Dynamic Programming solves complex problems by breaking them down into simpler, overlapping subproblems, solving each subproblem once, and storing their solutions.\n\n**Approaches:**\n- **Memoization (Top-Down)**: Solving recursively and caching results in a map/array.\n- **Tabulation (Bottom-Up)**: Solving iteratively, filling up a DP table from smallest subproblems upward.",
      flashcards: [
        { question: "What are the two key characteristics a problem must have for DP to apply?", answer: "1. Overlapping Subproblems (subproblems are computed repeatedly). 2. Optimal Substructure (the global optimal solution can be constructed from optimal subproblem solutions)." },
        { question: "How does memoization differ from tabulation?", answer: "Memoization is recursive, easy to write, but has recursive call stack overhead. Tabulation is iterative, uses less call memory, and executes bottom-up." }
      ]
    },
    {
      title: "Graph Algorithms (BFS & DFS)",
      concept: "Graphs consist of vertices (nodes) and edges (connections).\n\n- **Breadth-First Search (BFS)**: Visits nodes level-by-level using a **Queue**. Good for finding shortest paths in unweighted graphs. Time: O(V + E).\n- **Depth-First Search (DFS)**: Traverses deep along paths before backtracking, using recursion or a **Stack**. Good for connectivity check, topological sort. Time: O(V + E).\n- **Dijkstra's Algorithm**: Finds the shortest path in weighted graphs with non-negative edges, using a Min-Priority Queue. Time: O((V + E) log V).",
      flashcards: [
        { question: "How do you detect cycles in a directed graph?", answer: "Using DFS with a recursion stack state (coloring nodes: white = unvisited, gray = currently in recursion stack, black = fully processed). If a gray node is revisited, a cycle exists." },
        { question: "When does Dijkstra's algorithm fail?", answer: "When the graph contains negative edge weights. In such cases, use the Bellman-Ford algorithm." }
      ]
    }
  ],
  4: [
    {
      title: "SQL ACID Properties",
      concept: "ACID guarantees that database transactions are processed reliably.\n\n- **Atomicity**: The entire transaction succeeds, or the entire transaction is rolled back (All-or-Nothing).\n- **Consistency**: Transactions transition the database from one valid state to another, adhering to constraints.\n- **Isolation**: Concurrent transactions execute without interfering with one another (looks like they ran sequentially).\n- **Durability**: Once a transaction is committed, it persists even in the event of power loss or system crash.",
      flashcards: [
        { question: "What are the four SQL transaction isolation levels?", answer: "1. Read Uncommitted (allows dirty reads). 2. Read Committed (prevents dirty reads). 3. Repeatable Read (prevents non-repeatable reads). 4. Serializable (prevents phantom reads, highest performance cost)." },
        { question: "What is a Dirty Read?", answer: "A scenario where transaction A reads data written by transaction B that has not been committed yet. If transaction B rolls back, transaction A read invalid data." }
      ]
    },
    {
      title: "Database Indexing (B-Trees)",
      concept: "Indexes speed up data retrieval at the cost of slower writes and additional disk space.\n\n- **B-Trees**: The default index structure. Nodes store keys in sorted order. Fast lookup, insertions, and range queries (O(log N)).\n- **Hash Indexes**: Speed up exact match lookups (O(1)), but do not support range queries.\n- **Clustered Index**: Determines the physical order of rows on disk (only one clustered index allowed per table).\n- **Non-Clustered Index**: A separate structure containing pointers to the physical rows.",
      flashcards: [
        { question: "Why do writes become slower when you add indexes?", answer: "Because every insert, update, or delete transaction must modify not only the database table rows, but also update the corresponding index trees to keep them sorted." },
        { question: "What is an Index Seek vs Index Scan?", answer: "Index Seek: The database traverses the index tree directly to fetch specific keys (highly efficient). Index Scan: The database scans the entire leaf level of the index (less efficient)." }
      ]
    },
    {
      title: "NoSQL DB Architectures",
      concept: "Non-relational databases optimized for specific data models and high horizontal scale.\n\n- **Document (e.g. MongoDB)**: Stores data in JSON-like documents. Flexible schemas.\n- **Key-Value (e.g. Redis, Memcached)**: Fast key lookup, stored in memory.\n- **Columnar / Wide-Column (e.g. Cassandra)**: Stores data in columns instead of rows. Optimized for high write throughput and massive scale.\n- **Graph (e.g. Neo4j)**: Stores data as nodes and relationships (edges). Fast traversal of connections.",
      flashcards: [
        { question: "When would you prefer MongoDB over PostgreSQL?", answer: "When the database schema is highly dynamic or unstructured, horizontal scaling is a primary concern, or data maps directly to object-oriented domain models." },
        { question: "What is Cassandra's peer-to-peer write architecture?", answer: "It has no single master. Nodes form a ring, and any node can handle write requests, replicating data based on key hashing across the cluster." }
      ]
    },
    {
      title: "Replication & Consensus",
      concept: "Replication copies data across multiple servers to ensure high availability and fault tolerance.\n\n- **Leader-Follower (Master-Slave)**: One leader processes writes, replication updates followers. Followers handle reads.\n- **Multi-Leader**: Multiple nodes handle writes, requiring conflict resolution.\n- **Leaderless (Dynamo style)**: Clients write to multiple nodes directly.\n- **Consensus Protocols (Paxos, Raft)**: Algorithms ensuring distributed systems agree on a state (e.g. which node is the current leader). Requires a quorum (majority vote).",
      flashcards: [
        { question: "Explain the difference between synchronous and asynchronous replication.", answer: "Synchronous: The leader waits for replicas to confirm write before returning success (ensures consistency, slower writes). Asynchronous: The leader returns success immediately and replicates in background (faster writes, risk of data loss on leader crash)." },
        { question: "What is Quorum?", answer: "The minimum number of nodes in a cluster that must agree on an operation for it to succeed. In N nodes, Quorum is typically N/2 + 1." }
      ]
    },
    {
      title: "CAP Theorem & Consistency Models",
      concept: "Based on the CAP Theorem, a distributed system can guarantee at most two of the following three properties simultaneously:\n- **Consistency**: Every read receives the most recent write or an error.\n- **Availability**: Every non-failing node returns a non-error response (but without guaranteeing it contains the latest write).\n- **Partition Tolerance**: The system continues to operate despite network partition issues.\n\nSince networks are unreliable, partition tolerance (P) is mandatory, forcing databases to choose between Consistency (CP) and Availability (AP).",
      flashcards: [
        { question: "What is Eventual Consistency?", answer: "A weak consistency model. If no new updates are made, all replicas will eventually converge and return the same data value." },
        { question: "What is PACELC theorem?", answer: "An extension of CAP: If there is a Partition (P), choose Availability (A) vs Consistency (C); Else (E), choose Latency (L) vs Consistency (C)." }
      ]
    }
  ],
  5: [
    {
      title: "The STAR Method",
      concept: "A structured framework to answer behavioral interview questions.\n\n- **S - Situation**: Set the scene and provide details of the context.\n- **T - Task**: Explain the challenge, goal, or expectations.\n- **A - Action**: Describe the specific steps you took to address the challenge (focus on your individual contribution, not just 'we did').\n- **R - Result**: Quantify the outcome (e.g., 'saved 15% on API costs', 'reduced load times by 200ms').",
      flashcards: [
        { question: "Why is the Result the most critical part of the STAR method?", answer: "Because it validates that your actions were successful. Quantified metrics show engineering impact and business value." },
        { question: "How do you handle a behavioral question where the project ultimately failed?", answer: "Use the STAR method, but focus heavily on the learning outcome, retrospective analysis, and how you applied that learning to subsequent projects." }
      ]
    },
    {
      title: "Structuring Your Introduction",
      concept: "Your introduction (e.g. 'Tell me about yourself') sets the tone for the interview.\n\n**Format: Present, Past, Future**\n- **Present**: Current role, stack, and core technical competencies.\n- **Past**: Key accomplishments, projects you led, and systems you scaled.\n- **Future**: Why you are excited about this specific company and role, and how it aligns with your trajectory.",
      flashcards: [
        { question: "How long should your technical introduction be?", answer: "Ideally between 90 to 120 seconds. It should be concise, focusing on high-impact highlights and inviting follow-up questions." },
        { question: "What should you avoid in an introduction?", answer: "Reciting your entire resume chronological list, sharing overly personal details, or listing technologies you haven't used recently." }
      ]
    },
    {
      title: "Dealing with Conflict & Teamwork",
      concept: "Recruiters evaluate how you collaborate in stressful, ambiguous, or opposing environments.\n\n**Key principles when addressing conflict questions:**\n- **De-escalate**: Keep discussions professional, calm, and objective.\n- **Empathy**: Understand the other person's goals, constraints, and perspective.\n- **Data-Driven**: Solve disagreements by running benchmarks, creating prototypes, or writing A/B test specifications.\n- **Disagree & Commit**: If the team lead makes a decision, align fully and work to make it succeed.",
      flashcards: [
        { question: "How do you explain a conflict with a manager?", answer: "Frame it as a healthy technical disagreement. Discuss how you presented data, listened to their business context, and reached an agreement or committed to the path forward." },
        { question: "What is 'Disagree and Commit'?", answer: "A management principle where team members can debate decisions, but once a decision is finalized, everyone must align and execute it wholeheartedly, regardless of original disagreements." }
      ]
    },
    {
      title: "Handling Failure & Feedback",
      concept: "MNCs look for growth mindsets and candidates who take constructive criticism professionally.\n\n**Tips for handling failure stories:**\n- **Ownership**: Own the mistake fully. Avoid blaming dependencies, junior staff, or client changes.\n- **Action**: Explain the corrective steps you took to hotfix the system or mitigate damages.\n- **Process**: Describe the post-mortem steps (adding unit tests, modifying deployment pipelines) to ensure the failure never happens again.",
      flashcards: [
        { question: "What does taking 'extreme ownership' mean?", answer: "The belief that you are fully responsible for the success or failure of your tasks and projects, avoiding excuses or pointing fingers when errors occur." },
        { question: "How should you respond to negative feedback during a code review?", answer: "Approach it as a mentoring opportunity. Focus on code quality and styling standards. Ask clarifying questions to align with guidelines rather than getting defensive." }
      ]
    },
    {
      title: "Leadership & Owner Mindset",
      concept: "Evaluating senior engineering traits: taking initiative beyond your narrow job scope.\n\n- **Bias for Action**: Taking calculated risks and shipping solutions instead of waiting for perfect data.\n- **Customer Obsession**: Prioritizing user experience and performance over raw technical complexity.\n- **Deep Technical Understanding**: Not just using libraries, but knowing how they work under the hood.",
      flashcards: [
        { question: "What is 'Bias for Action'?", answer: "A preference for action and execution. In software, shipping code, gathering data, and iterating is often better than experiencing analysis paralysis." },
        { question: "How do you demonstrate customer obsession as a backend engineer?", answer: "By optimizing API performance, implementing fallback routes to prevent page crashes, and writing schema migrations that cause zero user downtime." }
      ]
    }
  ],
  6: [
    {
      title: "HTTPS & TLS/SSL Handshake",
      concept: "HTTPS encrypts communications between clients and servers using TLS.\n\n**TLS 1.2 Handshake Flow:**\n1. **Client Hello**: Send supported TLS versions and cipher suites.\n2. **Server Hello**: Server selects cipher suite and sends its digital Certificate (containing public key).\n3. **Key Exchange**: Client verifies certificate, generates a pre-master secret, encrypts it with server's public key, and sends it.\n4. **Session Keys**: Both parties derive symmetric session keys from the secret.\n5. **Finished**: Message verification complete, future packets are encrypted symmetrically.",
      flashcards: [
        { question: "Why does TLS use both asymmetric and symmetric encryption?", answer: "Asymmetric encryption (public/private key) is secure but computationally expensive. It is used during the handshake to exchange keys. Symmetric encryption (session key) is fast and is used to encrypt all actual application data." },
        { question: "What is a Certificate Authority (CA)?", answer: "A trusted third-party organization that validates the ownership of domains and issues cryptographic certificates, preventing man-in-the-middle attacks." }
      ]
    },
    {
      title: "OAuth 2.0 & OIDC Flows",
      concept: "OAuth 2.0 is an authorization framework. OpenID Connect (OIDC) is an identity layer built on top of OAuth 2.0 for authentication.\n\n**Key OAuth 2.0 Roles:**\n- **Resource Owner**: The User.\n- **Client**: The Application.\n- **Authorization Server**: The Auth Engine (e.g. Supabase, Auth0).\n- **Resource Server**: The Backend API.\n\n**Key Flow (Authorization Code Flow with PKCE):**\nClient redirects user to Auth Server. User consents. Auth Server sends an authorization code back to Client. Client exchanges code + PKCE verifier for Access & ID tokens.",
      flashcards: [
        { question: "What is PKCE (Proof Key for Code Exchange)?", answer: "An extension to OAuth 2.0 that prevents authorization code interception attacks on public clients (like single-page web apps or mobile apps) by using a dynamic code challenge." },
        { question: "What is the difference between Access Tokens and ID Tokens?", answer: "Access Token (OAuth): Authorizes application to access APIs. ID Token (OIDC): Contains user profile information (claims) validating user identity." }
      ]
    },
    {
      title: "Cookies vs JWT Sessions",
      concept: "Methods to maintain user login states.\n\n- **JSON Web Token (JWT)**: Stateless authentication. Session data is encoded in a cryptographically signed token stored on client. Verified by backend signature.\n- **Cookie Session**: Stateful authentication. Server stores session ID in a database/Redis and sends the ID to the client via a cookie. Backend checks session store on every request.\n\n**JWT Pros/Cons**: Fast, scales horizontally without DB hits, but cannot be easily revoked before expiration.\n**Session Pros/Cons**: Easily revokable, but requires a database read on every API call.",
      flashcards: [
        { question: "How do you secure a login session cookie?", answer: "By setting flags: 1. HttpOnly (prevents JS access, blocking XSS theft). 2. Secure (cookie transmitted only over HTTPS). 3. SameSite=Strict (prevents CSRF cookie transmission)." },
        { question: "What is JWT signature validation?", answer: "Verifying that the token header and payload match the signature using the server's secret key (HMAC) or public key (RSA), ensuring the token has not been tampered with." }
      ]
    },
    {
      title: "OWASP Top 10 Security Risks",
      concept: "Critical web application vulnerabilities.\n\n- **SQL Injection (SQLi)**: Injecting malicious SQL commands into input fields. Fixed by parameterized queries (Prepared Statements).\n- **Cross-Site Scripting (XSS)**: Injecting malicious JS scripts into pages viewed by other users. Fixed by sanitizing inputs and escaping outputs.\n- **Cross-Site Request Forgery (CSRF)**: Unauthenticated sites force a user's browser to execute actions on an authenticated site. Fixed by CSRF tokens and SameSite cookie policies.",
      flashcards: [
        { question: "How do prepared statements prevent SQL injection?", answer: "They separate query structure from parameter values. The database compiles the SQL query structure first, then inserts parameters as raw literal values, preventing parameter code execution." },
        { question: "What is the difference between Reflected and Stored XSS?", answer: "Reflected XSS: Malicious script is in the URL parameter and reflected back instantly. Stored XSS: Malicious script is stored in a database (like a blog post comment) and served to every user who visits the page." }
      ]
    },
    {
      title: "CORS & Content Security Policy (CSP)",
      concept: "Browser security mechanisms.\n\n- **CORS (Cross-Origin Resource Sharing)**: HTTP-header based mechanism that allows servers to declare which origins (outside their own) are permitted to read resources.\n- **Pre-flight request**: An OPTIONS request sent by the browser before the actual request to verify server permissions.\n- **CSP (Content Security Policy)**: An HTTP response header that restricts where resources (scripts, images, styles) can be loaded from, mitigating XSS.",
      flashcards: [
        { question: "What is a CORS pre-flight request?", answer: "An HTTP OPTIONS request sent automatically by the browser to verify if the cross-origin server supports the request method and headers before executing the actual payload request." },
        { question: "How does a CSP mitigate XSS attacks?", answer: "By locking down permitted script sources (e.g. only allowing scripts from self, or specific trusted domains), blocking inline script executions, and disabling eval()." }
      ]
    }
  ]
};

export default function InterviewPrepPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Progress state mapping: guideId -> array of completed module indexes
  const [completedModulesMap, setCompletedModulesMap] = useState<Record<number, number[]>>({});
  
  // Workspace states
  const [selectedGuide, setSelectedGuide] = useState<Guide | null>(null);
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [openCardIdx, setOpenCardIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  // Load progress from database
  useEffect(() => {
    const loadProgress = async () => {
      if (user) {
        const progress = await database.getUserProgress(user.id);
        setCompletedModulesMap(progress);
      }
    };
    loadProgress();
  }, [user]);

  if (loading || !user) return null;

  const handleSelectGuide = (guide: Guide) => {
    setSelectedGuide(guide);
    setActiveModuleIdx(0);
    setOpenCardIdx(null);
  };

  const toggleModuleCompletion = async (guideId: number, moduleIdx: number) => {
    if (!user) return;

    const list = completedModulesMap[guideId] || [];
    let updatedList: number[];

    if (list.includes(moduleIdx)) {
      updatedList = list.filter(idx => idx !== moduleIdx);
    } else {
      updatedList = [...list, moduleIdx];
      
      // Dynamic feedback triggers on module check
      if (updatedList.length === 5) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }

    const updatedMap = {
      ...completedModulesMap,
      [guideId]: updatedList
    };

    setCompletedModulesMap(updatedMap);
    await database.saveUserProgress(user.id, guideId, updatedList);
  };

  const getProgressInfo = (guideId: number) => {
    const completedCount = (completedModulesMap[guideId] || []).length;
    const totalCount = 5; // Fixed 5 modules per guide
    const percentage = Math.round((completedCount / totalCount) * 100);
    return { completedCount, totalCount, percentage };
  };

  // Study Room Workspace
  if (selectedGuide) {
    const modules = MODULE_DATA[selectedGuide.id] || [];
    const activeModule = modules[activeModuleIdx] || {
      title: "Module Loading...",
      concept: "Loading conceptual details...",
      flashcards: []
    };

    const { completedCount, percentage } = getProgressInfo(selectedGuide.id);
    const isModuleCompleted = (completedModulesMap[selectedGuide.id] || []).includes(activeModuleIdx);

    return (
      <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100">
        {/* Study Room Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-4 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedGuide(null)}
              className="flex items-center gap-1.5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-xs font-semibold"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
              <span>Back to Library</span>
            </button>
            <span className="h-5 w-px bg-slate-800" />
            <h1 className="text-base sm:text-lg font-bold font-heading text-slate-100 flex items-center gap-2">
              {selectedGuide.title}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Guide Progress</span>
              <span className="text-xs text-indigo-400 font-bold">{completedCount} / 5 completed ({percentage}%)</span>
            </div>
            <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden hidden sm:block">
              <div 
                className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Study Room Grid Layout */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-950">
          
          {/* Left Sidebar - Module Index */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-950/80 p-6 flex flex-col shrink-0 overflow-y-auto">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 font-heading">
              Study Syllabus
            </h2>

            <div className="space-y-2">
              {modules.map((m, idx) => {
                const isActive = idx === activeModuleIdx;
                const isDone = (completedModulesMap[selectedGuide.id] || []).includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveModuleIdx(idx);
                      setOpenCardIdx(null);
                    }}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                      isActive 
                        ? 'border-indigo-500/30 bg-indigo-500/5 text-indigo-400' 
                        : 'border-slate-800/80 hover:border-slate-700 bg-slate-900/40 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 max-w-[85%]">
                      <span className="text-xs font-bold mt-0.5 opacity-60">0{idx + 1}</span>
                      <span className="text-xs font-bold leading-tight line-clamp-2">{m.title}</span>
                    </div>

                    {isDone ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                    ) : (
                      <div className="h-4.5 w-4.5 rounded-full border border-slate-700 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Area - Concept details & Flashcards */}
          <div className="flex-1 bg-slate-900 p-6 sm:p-8 overflow-y-auto flex flex-col h-[calc(100vh-69px)] md:h-[calc(100vh-69px)]">
            
            {/* active module detail */}
            <div className="flex-1 space-y-8 max-w-4xl w-full mx-auto">
              
              {/* Concept Section */}
              <div className="bg-slate-950 rounded-2xl border border-slate-800/60 p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                    Concept Breakdown
                  </span>
                  <button
                    onClick={() => toggleModuleCompletion(selectedGuide.id, activeModuleIdx)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      isModuleCompleted
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    {isModuleCompleted ? <CheckCircle className="h-3.5 w-3.5" /> : <div className="h-3.5 w-3.5 rounded-full border border-slate-600" />}
                    <span>{isModuleCompleted ? 'Completed' : 'Mark as Complete'}</span>
                  </button>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold font-heading text-slate-100 mb-6">
                  {activeModule.title}
                </h2>

                <div className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-slate-300 font-sans prose prose-invert max-w-none">
                  {activeModule.concept}
                </div>
              </div>

              {/* Flashcards Section */}
              {activeModule.flashcards && activeModule.flashcards.length > 0 && (
                <div className="space-y-4 pb-10">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <HelpCircle className="h-5 w-5 text-indigo-400" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-100">Review Flashcards</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {activeModule.flashcards.map((card, cardIdx) => {
                      const isFlipped = openCardIdx === cardIdx;
                      return (
                        <div
                          key={cardIdx}
                          onClick={() => setOpenCardIdx(isFlipped ? null : cardIdx)}
                          className="cursor-pointer group relative bg-slate-950/70 border border-slate-800/80 hover:border-indigo-500/30 rounded-2xl p-6 min-h-[160px] flex flex-col justify-between transition-all hover:shadow-md"
                        >
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">
                              Flashcard 0{cardIdx + 1}
                            </span>
                            <h4 className="text-xs sm:text-sm font-bold text-slate-100 font-heading leading-snug">
                              {card.question}
                            </h4>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-900/60 flex items-center justify-between text-xs font-semibold">
                            <span className="text-indigo-400 group-hover:text-indigo-300 flex items-center gap-1.5">
                              {isFlipped ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  <span>Hide Answer</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>Reveal Answer</span>
                                </>
                              )}
                            </span>
                            <span className="text-slate-500 text-[10px] font-bold tracking-wider uppercase">Click to flip</span>
                          </div>

                          {/* Flip answer overlay */}
                          {isFlipped && (
                            <div className="absolute inset-0 bg-slate-950 border border-indigo-500/20 rounded-2xl p-6 flex flex-col justify-between z-10 overflow-y-auto">
                              <div>
                                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-2">Answer</span>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans font-medium">
                                  {card.answer}
                                </p>
                              </div>
                              <div className="text-[10px] font-bold text-slate-500 text-right uppercase tracking-wider mt-4">Click to flip back</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Navigation controls */}
              <div className="flex justify-between items-center border-t border-slate-800/80 pt-6 pb-12 shrink-0">
                <button
                  disabled={activeModuleIdx === 0}
                  onClick={() => {
                    setActiveModuleIdx(prev => prev - 1);
                    setOpenCardIdx(null);
                  }}
                  className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                  <span>Prev Module</span>
                </button>
                <button
                  disabled={activeModuleIdx === modules.length - 1}
                  onClick={() => {
                    setActiveModuleIdx(prev => prev + 1);
                    setOpenCardIdx(null);
                  }}
                  className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <span>Next Module</span>
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>
    );
  }

  // Dashboard syllabus overview
  return (
    <div className="flex flex-col min-h-screen bg-slate-50/55">
      <Header />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase font-heading">
            Prep Room
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-1 mb-2 font-heading">
            Interview Study Guides
          </h1>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
            Acquire conceptual depth with these 6 essential topics, specifically structured for MNC recruitment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GUIDES.map((guide) => {
            const { completedCount, totalCount, percentage } = getProgressInfo(guide.id);
            return (
              <div
                key={guide.id}
                className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${guide.color}`}>
                      <guide.icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                      {completedCount === 5 ? (
                        <>
                          <BookOpenCheck className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-emerald-600 font-bold">Done</span>
                        </>
                      ) : (
                        <span>{completedCount}/{totalCount} modules</span>
                      )}
                    </span>
                  </div>
                  
                  <h3 className="text-base font-bold text-slate-800 font-heading">
                    {guide.title}
                  </h3>
                  
                  {/* Progress bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                      <span>Progress</span>
                      <span>{percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-50 pt-4 flex justify-end">
                  <button
                    onClick={() => handleSelectGuide(guide)}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 px-3.5 py-1.5 rounded-lg transition-colors border border-indigo-100/50 flex items-center gap-1"
                  >
                    <span>{completedCount === 0 ? 'Start Study' : 'Resume Study'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
