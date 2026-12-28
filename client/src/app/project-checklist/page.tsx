
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  CircleHelp,
} from "lucide-react";

type ChecklistItem = {
  id: string;
  title: string;
  description: string;
  verify?: boolean;
};

type ChecklistGroup = {
  title: string;
  description: string;
  items: ChecklistItem[];
};

const STORAGE_KEY = "caterpro-compliance-checklist";

const groups: ChecklistGroup[] = [
  {
    title: "01. Project foundation",
    description: "Core setup and project structure.",
    items: [
      {
        id: "frontend",
        title: "Frontend application is configured",
        description: "Next.js application, routes, layouts and reusable components.",
      },
      {
        id: "backend",
        title: "Backend application is configured",
        description: "Express server, API routes and application structure.",
      },
      {
        id: "database",
        title: "Database connection is working",
        description: "MongoDB connection and required data models.",
        verify: true,
      },
      {
        id: "environment",
        title: "Environment variables are configured",
        description: "Secrets and API configuration are stored outside source code.",
        verify: true,
      },
    ],
  },
  {
    title: "02. User experience",
    description: "Customer-facing features and navigation.",
    items: [
      {
        id: "responsive",
        title: "Responsive layouts are implemented",
        description: "Check mobile, tablet and desktop screen sizes.",
        verify: true,
      },
      {
        id: "packages",
        title: "Catering packages are displayed",
        description: "Customers can explore available catering packages.",
        verify: true,
      },
      {
        id: "details",
        title: "Package details are accessible",
        description: "Check package information, pricing and relevant details.",
        verify: true,
      },
      {
        id: "navigation",
        title: "Navigation links work correctly",
        description: "Check menus, footer links and dashboard navigation.",
        verify: true,
      },
    ],
  },
  {
    title: "03. Booking and payments",
    description: "The main catering booking workflow.",
    items: [
      {
        id: "booking",
        title: "Booking workflow is functional",
        description: "Customers can submit catering booking requests.",
        verify: true,
      },
      {
        id: "booking-management",
        title: "Booking management is functional",
        description: "Relevant users can view and manage booking requests.",
        verify: true,
      },
      {
        id: "payments",
        title: "Payment workflow is checked",
        description: "Verify payment status and transaction handling.",
        verify: true,
      },
      {
        id: "history",
        title: "Booking and payment history is accessible",
        description: "Verify that users see the correct records.",
        verify: true,
      },
    ],
  },
  {
    title: "04. Dashboard and administration",
    description: "Role-based access and management features.",
    items: [
      {
        id: "customer-dashboard",
        title: "Customer dashboard is functional",
        description: "Check customer overview, bookings and profile.",
        verify: true,
      },
      {
        id: "manager-dashboard",
        title: "Manager dashboard is functional",
        description: "Check package and booking management.",
        verify: true,
      },
      {
        id: "admin-dashboard",
        title: "Admin dashboard is functional",
        description: "Check customer, manager, package and transaction sections.",
        verify: true,
      },
      {
        id: "authentication",
        title: "Authentication and permissions are verified",
        description: "Check login, sessions and protected routes.",
        verify: true,
      },
    ],
  },
  {
    title: "05. Quality and deployment",
    description: "Final checks before project submission.",
    items: [
      {
        id: "errors",
        title: "No blocking application errors remain",
        description: "Check browser console, server logs and failed API requests.",
        verify: true,
      },
      {
        id: "build",
        title: "Production build completes successfully",
        description: "Run the production build and resolve build errors.",
        verify: true,
      },
      {
        id: "deployment",
        title: "Deployed application is accessible",
        description: "Verify the frontend and backend deployment.",
        verify: true,
      },
      {
        id: "readme",
        title: "README and project documentation are complete",
        description: "Include setup instructions, features and required project links.",
        verify: true,
      },
    ],
  },
];

const allItems = groups.flatMap((group) => group.items);
const totalItems = allItems.length;

export default function ProjectChecklistPage() {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setCompleted(JSON.parse(saved));
      }
    } catch {
      console.error("Unable to load saved checklist progress.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      console.error("Unable to save checklist progress.");
    }
  }, [completed, ready]);

  const completedCount = allItems.filter(
    (item) => completed[item.id],
  ).length;

  const percentage = Math.round(
    (completedCount / totalItems) * 100,
  );

  const toggleItem = (id: string) => {
    setCompleted((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  return (
    <main>
      <section className="compliance-hero">
        <div className="container">
          <Link href="/dashboard/admin" className="back-link">
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div>
            <span className="eyebrow">CATERPRO · PROJECT REVIEW</span>

            <h1>
              Project <em>checklist.</em>
            </h1>

            <p>
              Keep track of the essential project features, functionality
              and delivery requirements. Mark each item as you verify it.
            </p>
          </div>

          <div className="compliance-summary">
            <div>
              <b>{completedCount}/{totalItems}</b>
              <span>ITEMS COMPLETED</span>
            </div>

            <div>
              <b>{percentage}%</b>
              <span>OVERALL PROGRESS</span>
            </div>

            <div>
              <b>{totalItems - completedCount}</b>
              <span>ITEMS REMAINING</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 42, paddingBottom: 60 }}>
        <div className="compliance-next" style={{ paddingTop: 22 }}>
          <ShieldCheck size={24} className="compliance-done" />

          <div>
            <h2>Your project progress</h2>
            <p>
              This is a general CaterPro project review checklist.
              Check each item against the actual running application and
              your assignment instructions before marking it complete.
            </p>

            <div
              className="checklist-progress"
              style={{ marginTop: 16, maxWidth: 620 }}
            >
              <span style={{ width: `${percentage}%` }} />
            </div>
          </div>
        </div>

        <div className="compliance-groups">
          {groups.map((group) => {
            const groupCompleted = group.items.filter(
              (item) => completed[item.id],
            ).length;

            return (
              <section className="compliance-group" key={group.title}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <div>
                    <h2>{group.title}</h2>
                    <p
                      style={{
                        margin: "-6px 0 15px",
                        color: "var(--muted)",
                        fontSize: 11,
                      }}
                    >
                      {group.description}
                    </p>
                  </div>

                  <span className="compliance-status">
                    {groupCompleted}/{group.items.length} completed
                  </span>
                </div>

                <div className="compliance-items">
                  {group.items.map((item) => {
                    const isDone = Boolean(completed[item.id]);

                    return (
                      <div className="compliance-item" key={item.id}>
                        <label
                          className="compliance-check"
                          htmlFor={`check-${item.id}`}
                        >
                          <input
                            id={`check-${item.id}`}
                            type="checkbox"
                            checked={isDone}
                            onChange={() => toggleItem(item.id)}
                          />
                        </label>

                        <div>
                          <p
                            className={isDone ? "compliance-done" : ""}
                            style={{
                              textDecoration: isDone ? "line-through" : "none",
                            }}
                          >
                            {item.title}
                          </p>

                          <em>{item.description}</em>

                          {item.verify && (
                            <small>
                              <CircleHelp size={12} />
                              Requires manual verification
                            </small>
                          )}
                        </div>

                        <span
                          className={`compliance-status ${
                            isDone ? "" : "verify"
                          }`}
                        >
                          {isDone ? "Completed" : "Pending"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="compliance-next" style={{ marginTop: 30, paddingTop: 24 }}>
          <ClipboardCheck size={24} className="compliance-done" />

          <div>
            <h2>Keep moving forward.</h2>
            <p>
              Your progress is saved in this browser. You can return to this
              page later and continue checking your project.
            </p>

            <div className="checklist-bottom">
              <Link href="/dashboard/admin">
                <ArrowLeft size={15} />
                Return to admin dashboard
              </Link>

              <Link href="/packages">
                Explore catering packages
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
