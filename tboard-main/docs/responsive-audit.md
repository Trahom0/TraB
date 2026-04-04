# Responsive Audit — Dashboard

**Baseline**: Sidebar always visible on the left, no drawer/burger.  
**Scope**: `dashboard/src/components/**`, `dashboard/src/components/ui/**`, `dashboard/src/index.css`, `dashboard/src/styles/globals.css`.

**Audit Method**
- Static inspection of component markup and class usage.
- Static scan for fixed sizes, hard grids, overflow, and breakpoint‑based utilities.
- No runtime rendering tests performed in this audit.

**Executive Summary**
- The primary blocker is **CSS pipeline drift**: the app loads a precompiled `index.css` that **does not include responsive media queries or arbitrary utilities**, while most components rely heavily on `sm:/md:/lg:` classes and bracketed utilities like `grid-cols-[...]` and `w-[...]`.
- Result: responsive rules **do not apply**, `hidden md:block` patterns **stay hidden**, and grid/spacing tweaks for breakpoints **never activate**.
- The sidebar stacking/overlap is a direct symptom of these missing responsive variants.

**Root Cause (Systemic)**
- `dashboard/src/main.tsx` imports `dashboard/src/index.css`, which is a **precompiled Tailwind bundle**.
- That bundle contains no `@media (min-width: …)` breakpoints and is **missing arbitrary utility values**, so `sm:*`, `md:*`, `lg:*`, `xl:*`, and `2xl:*` classes do nothing.
- `dashboard/src/styles/globals.css` contains `@import "tailwindcss";` and theme tokens, but it is **not imported**, so the live CSS does not come from Tailwind’s build pipeline.

**Systemic Blockers (Global Issues)**
1. **Responsive utilities missing**: all `sm:/md:/lg:` classes are currently inert. This impacts nearly every component.
2. **Arbitrary values missing**: classes like `grid-cols-[1fr_380px]`, `w-[420px]`, `min-w-[720px]` are likely not present in the compiled CSS.
3. **Hidden toggles break**: `hidden md:block` stays hidden, `md:hidden` never hides, and view toggles are unreliable.
4. **Layout roles depend on breakpoints**: sidebar sizing, dashboard column splits, and list/table modes depend on breakpoint classes that do not exist.

---

**Inventory (All Design Elements)**

**Global CSS**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/index.css` | Compiled Tailwind bundle | Provide base + responsive utilities for all components. |
| `dashboard/src/styles/globals.css` | Theme + Tailwind entry | Provide theme + generate responsive utilities. |

**Layout / Navigation / Shell**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/components/AppLayout.tsx` | App shell grid | Sidebar + content columns should remain aligned at all widths. |
| `dashboard/src/components/Sidebar.tsx` | Primary nav | Sticky left column; width adapts; scrolls internally. |
| `dashboard/src/components/Header.tsx` | Top header | Stacks on small screens, horizontal on wider screens. |
| `dashboard/src/components/OfflineBanner.tsx` | System banner | Full‑width bar; wraps text safely. |
| `dashboard/src/components/ApiHealthIndicator.tsx` | Status chip | Inline, should not overflow in tight header spaces. |
| `dashboard/src/components/FilterChips.tsx` | Filter chip row | Wraps to multiple lines on small screens. |

**Dashboard & Cards**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/components/Dashboard.tsx` | Dashboard layout | Two‑column on wide screens; stacks on small screens. |
| `dashboard/src/components/HealthMetricCard.tsx` | Metric card | Scales text and padding; no overflow. |
| `dashboard/src/components/QuickStats.tsx` | Demographics card | 1‑column on mobile, 2‑column on wide. |
| `dashboard/src/components/ActivityChart.tsx` | Line chart | Full‑width on small; aligns legend cleanly. |
| `dashboard/src/components/RecentAlerts.tsx` | Alerts card | Maintains readable list; no clipping. |
| `dashboard/src/components/ProgressCard.tsx` | Progress/Tasks | Chart + list should stack cleanly. |
| `dashboard/src/components/VitalsChart.tsx` | (Optional) chart | Scales to container width. |

**List Pages**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/components/GuardiansPage.tsx` | Guardians list | Card layout on mobile; table/grid on desktop. |
| `dashboard/src/components/OrphansPage.tsx` | Orphans list | Card layout on mobile; table/grid on desktop. |
| `dashboard/src/components/SponsorsPage.tsx` | Sponsors list | Card layout on mobile; table/grid on desktop. |
| `dashboard/src/components/SponsorshipsPage.tsx` | Sponsorships list | Card layout on mobile; table/grid on desktop. |
| `dashboard/src/components/TransactionsPage.tsx` | Transactions list | Card layout on mobile; dense layout on desktop. |
| `dashboard/src/components/UserManagementPage.tsx` | Users/Roles/Permissions | Mobile cards or stacked rows; table on desktop. |

**Profile Pages**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/components/UserProfilePage.tsx` | User profile editor | Inputs stack on mobile, 2‑col on wide screens. |
| `dashboard/src/components/OrphanProfile.tsx` | Orphan profile | 1‑col on mobile, multi‑col on wide screens. |
| `dashboard/src/components/GuardianProfile.tsx` | Guardian profile | 1‑col on mobile, multi‑col on wide screens. |
| `dashboard/src/components/SponsorProfile.tsx` | Sponsor profile | 1‑col on mobile, multi‑col on wide screens. |
| `dashboard/src/components/SponsorshipProfile.tsx` | Sponsorship profile | 1‑col on mobile, multi‑col on wide screens. |

**Modals & Dialogs**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/components/GuardianModal.tsx` | Guardian create/edit | Full‑width on small screens; scrollable. |
| `dashboard/src/components/OrphanModal.tsx` | Orphan create/edit | Full‑width on small screens; scrollable. |
| `dashboard/src/components/SponsorModal.tsx` | Sponsor create/edit | Full‑width on small screens; scrollable. |
| `dashboard/src/components/SponsorshipModal.tsx` | Sponsorship create/edit | Full‑width on small screens; scrollable. |
| `dashboard/src/components/SponsorshipModals.tsx` | Multiple modals | Full‑width on small screens; scrollable. |
| `dashboard/src/components/common/ConfirmDialog.tsx` | Confirm dialog | Max‑width on desktop; full‑width on mobile. |

**Auth / System Pages**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/components/LoginPage.tsx` | Login | Centered card, full‑width on mobile. |
| `dashboard/src/components/UnauthorizedPage.tsx` | Unauthorized | Centered message; wraps text. |
| `dashboard/src/components/ProtectedRoute.tsx` | Auth gate | Non‑visual; no layout impact. |
| `dashboard/src/components/LoadingSpinner.tsx` | Page spinner | Centered; scales safely. |
| `dashboard/src/components/common/LoadingSpinner.tsx` | Spinner | Small inline size. |
| `dashboard/src/components/common/EmptyState.tsx` | Empty state | Centered content; responsive text. |
| `dashboard/src/components/common/ErrorBoundary.tsx` | Error wrapper | Non‑visual unless error state. |
| `dashboard/src/components/common/Pagination.tsx` | Pagination | Wraps on narrow widths. |
| `dashboard/src/components/figma/ImageWithFallback.tsx` | Image wrapper | Scales to container. |

**UI Primitives**
| Path | Primary Role | Expected Responsive Behavior |
| --- | --- | --- |
| `dashboard/src/components/ui/accordion.tsx` | Accordion | Collapses/expands without overflow. |
| `dashboard/src/components/ui/alert-dialog.tsx` | Alert dialog | Max‑width on desktop; full‑width on mobile. |
| `dashboard/src/components/ui/alert.tsx` | Alert | Full‑width block. |
| `dashboard/src/components/ui/aspect-ratio.tsx` | Media wrapper | Maintain aspect ratio in responsive containers. |
| `dashboard/src/components/ui/avatar.tsx` | Avatar | Fixed size; should not overflow. |
| `dashboard/src/components/ui/badge.tsx` | Badge | Inline; wraps if needed. |
| `dashboard/src/components/ui/breadcrumb.tsx` | Breadcrumb | Wraps on small screens. |
| `dashboard/src/components/ui/button.tsx` | Button | Scales; adequate tap targets. |
| `dashboard/src/components/ui/calendar.tsx` | Calendar | Stack months on small screens. |
| `dashboard/src/components/ui/card.tsx` | Card container | Full‑width blocks with consistent padding. |
| `dashboard/src/components/ui/carousel.tsx` | Carousel | Overflow handling on small screens. |
| `dashboard/src/components/ui/chart.tsx` | Chart wrapper | Responsive SVG container. |
| `dashboard/src/components/ui/checkbox.tsx` | Checkbox | Inline. |
| `dashboard/src/components/ui/collapsible.tsx` | Collapsible | Stable size transitions. |
| `dashboard/src/components/ui/command.tsx` | Command palette | Max height, scroll within viewport. |
| `dashboard/src/components/ui/context-menu.tsx` | Context menu | Correct z‑index and bounds. |
| `dashboard/src/components/ui/dialog.tsx` | Dialog | Responsive max‑width and padding. |
| `dashboard/src/components/ui/drawer.tsx` | Drawer | Off‑canvas (baseline says unused). |
| `dashboard/src/components/ui/dropdown-menu.tsx` | Dropdown | Correct z‑index and bounds. |
| `dashboard/src/components/ui/form.tsx` | Form | Vertical stack and spacing. |
| `dashboard/src/components/ui/hover-card.tsx` | Hover card | Repositions on small screens. |
| `dashboard/src/components/ui/input-otp.tsx` | OTP input | Wraps on narrow widths. |
| `dashboard/src/components/ui/input.tsx` | Input | Full‑width on mobile. |
| `dashboard/src/components/ui/label.tsx` | Label | Inline. |
| `dashboard/src/components/ui/menubar.tsx` | Menubar | Wraps on small screens. |
| `dashboard/src/components/ui/navigation-menu.tsx` | Navigation menu | Collapses properly for small screens. |
| `dashboard/src/components/ui/pagination.tsx` | Pagination | Wraps, hides labels on mobile. |
| `dashboard/src/components/ui/popover.tsx` | Popover | Repositions; no overflow. |
| `dashboard/src/components/ui/progress.tsx` | Progress bar | Full‑width bar. |
| `dashboard/src/components/ui/radio-group.tsx` | Radio group | Stack on mobile. |
| `dashboard/src/components/ui/resizable.tsx` | Resizable panels | No overflow; handle visibility. |
| `dashboard/src/components/ui/scroll-area.tsx` | Scroll area | Internal scrolling. |
| `dashboard/src/components/ui/select.tsx` | Select | Full‑width on mobile. |
| `dashboard/src/components/ui/separator.tsx` | Separator | Full‑width line. |
| `dashboard/src/components/ui/sheet.tsx` | Sheet | Off‑canvas (baseline says unused). |
| `dashboard/src/components/ui/sidebar.tsx` | Shadcn sidebar | Off‑canvas/collapsible variant. |
| `dashboard/src/components/ui/skeleton.tsx` | Skeleton | Block element sizing. |
| `dashboard/src/components/ui/slider.tsx` | Slider | Full‑width track. |
| `dashboard/src/components/ui/sonner.tsx` | Toasts | Non‑blocking; safe on small screens. |
| `dashboard/src/components/ui/switch.tsx` | Switch | Inline. |
| `dashboard/src/components/ui/table.tsx` | Table wrapper | Scrolls horizontally on small screens. |
| `dashboard/src/components/ui/tabs.tsx` | Tabs | Wrap/scroll on small screens. |
| `dashboard/src/components/ui/textarea.tsx` | Textarea | Full‑width on mobile. |
| `dashboard/src/components/ui/toggle-group.tsx` | Toggle group | Wrap on small screens. |
| `dashboard/src/components/ui/toggle.tsx` | Toggle | Inline. |
| `dashboard/src/components/ui/tooltip.tsx` | Tooltip | Repositions; no overflow. |

---

**Component Matrix (Issues, Impact, Fix Direction)**

**Global CSS**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/index.css` | Precompiled bundle lacks responsive `@media` rules and arbitrary utilities. | All breakpoints inert; `sm:/md:/lg:` never apply. | Blocker | Restore Tailwind pipeline or manually add media queries. |
| `dashboard/src/styles/globals.css` | Tailwind entry file not imported; theme tokens unused at runtime. | Breakpoints and theme config never compiled. | High | Import this file and enable Tailwind build. |

**Layout / Navigation**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/components/AppLayout.tsx` | Uses `sm:/lg:` padding; grid relies on custom sizing. | Spacing never scales; layout tuning fails at 768+. | High | Ensure responsive utilities exist or add explicit media rules. |
| `dashboard/src/components/Sidebar.tsx` | Sticky behavior depends on layout spacing; relies on `sm:` padding. | Sidebar width/padding not adapting; can crowd content. | High | Define fixed sidebar width + media rules; keep sticky. |
| `dashboard/src/components/Header.tsx` | `sm:flex-row` never applies; header always stacked. | Desktop shows mobile layout; actions may wrap. | High | Restore breakpoints; add explicit flex rules. |
| `dashboard/src/components/OfflineBanner.tsx` | Safe; no breakpoint usage. | Minimal impact. | Low | None. |
| `dashboard/src/components/ApiHealthIndicator.tsx` | Inline element; no breakpoint usage. | Minimal impact. | Low | None. |
| `dashboard/src/components/FilterChips.tsx` | Chip wrap depends on flex; no hard breakpoints but may overflow in narrow containers. | Chips can overflow on small widths. | Medium | Add `flex-wrap` + gap or container width constraints. |

**Dashboard & Cards**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/components/Dashboard.tsx` | Uses `lg:grid-cols-[1fr_380px]`, `sm:` and `xl:` grids (arbitrary + breakpoints). | Right column never appears; metrics always 1‑col. | High | Replace with explicit media queries or real Tailwind build. |
| `dashboard/src/components/HealthMetricCard.tsx` | Uses `sm:` text sizes. | Text never scales; may be too large on mobile or too small on desktop. | Medium | Add real responsive typography. |
| `dashboard/src/components/QuickStats.tsx` | `sm:grid-cols-2` never applies. | Always 1‑col; spacing too tall on desktop. | Medium | Enable breakpoints. |
| `dashboard/src/components/ActivityChart.tsx` | `sm:` padding + legend layout relies on flex. | Spacing never scales; legend may wrap poorly. | Medium | Add explicit responsive padding/legend rules. |
| `dashboard/src/components/RecentAlerts.tsx` | `sm:` padding; list items may overflow if text is long. | Desktop spacing stays mobile‑sized. | Medium | Responsive padding/typography. |
| `dashboard/src/components/ProgressCard.tsx` | `sm:` heights and text sizes. | Chart height fixed to smallest size. | Medium | Responsive height + text scaling. |
| `dashboard/src/components/VitalsChart.tsx` | Unused; similar risks as ActivityChart. | N/A unless enabled. | Low | If used, apply same responsive fixes. |

**List Pages**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/components/GuardiansPage.tsx` | `hidden md:flex`, `md:grid` and `min-w-[720px]` patterns rely on breakpoints + arbitrary values. | List view can be hidden entirely; card/list toggles break. | High | Rebuild responsive logic with working breakpoints. |
| `dashboard/src/components/OrphansPage.tsx` | Same as Guardians; uses `min-w-[720px]`, `hidden md:block`. | Table may be hidden; overflow not controlled. | High | Same fix as above. |
| `dashboard/src/components/SponsorsPage.tsx` | Uses `md:flex`, `md:block`, `min-w-[720px]` and grid breakpoints. | Desktop list layout never activates. | High | Enable responsive utilities; adjust table/list handling. |
| `dashboard/src/components/SponsorshipsPage.tsx` | Uses `md:flex`, `md:grid`, `hidden md:block`. | Desktop grid/list views never trigger. | High | Same as above. |
| `dashboard/src/components/TransactionsPage.tsx` | `lg:flex-row` and grid breakpoints. | Always stacked; dense layout never appears. | High | Restore breakpoints. |
| `dashboard/src/components/UserManagementPage.tsx` | Uses `md:grid-cols-[...]`, `hidden md:block`, `lg:`. | Table layout breaks; columns hidden or always visible incorrectly. | High | Restore breakpoints + replace arbitrary columns with explicit CSS. |

**Profile Pages**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/components/UserProfilePage.tsx` | `lg:grid-cols-[...]` and `md:grid-cols-2` rely on breakpoints. | Always 1‑column; panels oversized on desktop. | High | Add working breakpoints. |
| `dashboard/src/components/OrphanProfile.tsx` | Multiple `md:` and `lg:` grids. | Desktop layout collapses to 1‑col. | High | Same as above. |
| `dashboard/src/components/GuardianProfile.tsx` | Uses `lg:` and `sm:` grids for stats rows. | Desktop layout never activates; content stacks awkwardly. | High | Same as above. |
| `dashboard/src/components/SponsorProfile.tsx` | Uses `lg:` and `sm:` grids. | Desktop layout never activates. | High | Same as above. |
| `dashboard/src/components/SponsorshipProfile.tsx` | Uses `lg:` grids and `md:` columns. | Desktop layout never activates. | High | Same as above. |

**Modals & Dialogs**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/components/GuardianModal.tsx` | Uses `sm:` padding and `sm:grid-cols-2`. | Always single‑column; desktop form too long. | Medium | Restore breakpoints or add explicit columns at desktop. |
| `dashboard/src/components/OrphanModal.tsx` | Same as GuardianModal. | Same impact. | Medium | Same fix. |
| `dashboard/src/components/SponsorModal.tsx` | Same as GuardianModal. | Same impact. | Medium | Same fix. |
| `dashboard/src/components/SponsorshipModal.tsx` | Fixed `max-w-2xl` and no responsive width rules. | May overflow on small devices if max width not constrained. | Medium | Add `max-w-[calc(100%-2rem)]` or responsive rules. |
| `dashboard/src/components/SponsorshipModals.tsx` | Multiple modal layouts; fixed `max-w-2xl` and non‑responsive padding. | Modal density too high on small screens. | Medium | Add responsive padding + max width rules. |
| `dashboard/src/components/common/ConfirmDialog.tsx` | Fixed `max-w-md` without responsive scaling. | Dialog can be too wide on small screens. | Medium | Add responsive width (`w-full` + max width). |

**Auth / System Pages**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/components/LoginPage.tsx` | Uses `w-[420px]` and `max-w-[92vw]` (arbitrary utilities may be missing). | Login panel may expand to full width unexpectedly. | Medium | Replace with inline width or standard max‑width class. |
| `dashboard/src/components/UnauthorizedPage.tsx` | Simple layout; no breakpoint rules. | Low risk. | Low | None. |
| `dashboard/src/components/ProtectedRoute.tsx` | Non‑visual; no layout impact. | N/A. | Low | None. |
| `dashboard/src/components/LoadingSpinner.tsx` | Simple; no breakpoints. | N/A. | Low | None. |
| `dashboard/src/components/common/LoadingSpinner.tsx` | Simple; no breakpoints. | N/A. | Low | None. |
| `dashboard/src/components/common/EmptyState.tsx` | Simple; no breakpoints. | Low risk. | Low | None. |
| `dashboard/src/components/common/ErrorBoundary.tsx` | Non‑visual; no layout impact. | N/A. | Low | None. |
| `dashboard/src/components/common/Pagination.tsx` | Uses `sm:` label display. | Labels always hidden or always shown depending on base. | Medium | Restore breakpoints. |
| `dashboard/src/components/figma/ImageWithFallback.tsx` | Image wrapper; no breakpoints. | Low risk. | Low | None. |

**UI Primitives**
| Path | Issues / Risks | Breakpoint Impact | Severity | Fix Direction |
| --- | --- | --- | --- | --- |
| `dashboard/src/components/ui/accordion.tsx` | No responsive classes. | Low risk. | Low | None. |
| `dashboard/src/components/ui/alert-dialog.tsx` | Uses `sm:max-w-lg`. | Dialog size never expands. | Medium | Restore breakpoints. |
| `dashboard/src/components/ui/alert.tsx` | No responsive classes. | Low risk. | Low | None. |
| `dashboard/src/components/ui/aspect-ratio.tsx` | Fixed ratio; container size depends on parent. | Low risk. | Low | None. |
| `dashboard/src/components/ui/avatar.tsx` | Fixed size. | Low risk. | Low | None. |
| `dashboard/src/components/ui/badge.tsx` | Inline; no breakpoints. | Low risk. | Low | None. |
| `dashboard/src/components/ui/breadcrumb.tsx` | Uses `sm:gap` and wrapping. | Gaps never change. | Medium | Restore breakpoints. |
| `dashboard/src/components/ui/button.tsx` | Uses size variants; no breakpoints. | Low risk. | Low | None. |
| `dashboard/src/components/ui/calendar.tsx` | Uses `sm:flex-row`. | Month layout stays stacked. | Medium | Restore breakpoints. |
| `dashboard/src/components/ui/card.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/carousel.tsx` | Uses overflow/scroll. | Medium risk on small screens. | Medium | Ensure container width + snap/overflow rules. |
| `dashboard/src/components/ui/chart.tsx` | Responsive container; but parent sizing relies on breakpoints. | Medium risk. | Medium | Ensure parent sizing rules exist. |
| `dashboard/src/components/ui/checkbox.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/collapsible.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/command.tsx` | Uses `max-h-[300px]` and nested sizes. | Medium risk on small screens. | Medium | Ensure max height scales with viewport. |
| `dashboard/src/components/ui/context-menu.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/dialog.tsx` | Uses `sm:max-w-lg`. | Dialog width never expands. | Medium | Restore breakpoints. |
| `dashboard/src/components/ui/drawer.tsx` | Off‑canvas component conflicts with baseline. | N/A unless used. | Medium | Avoid using or replace with fixed sidebar. |
| `dashboard/src/components/ui/dropdown-menu.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/form.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/hover-card.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/input-otp.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/input.tsx` | Uses `md:text-sm`. | Text size never changes. | Low | None. |
| `dashboard/src/components/ui/label.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/menubar.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/navigation-menu.tsx` | Uses `md:` positioning and widths. | Menu never switches layout. | Medium | Restore breakpoints. |
| `dashboard/src/components/ui/pagination.tsx` | Uses `sm:` labels. | Labels never appear. | Medium | Restore breakpoints. |
| `dashboard/src/components/ui/popover.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/progress.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/radio-group.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/resizable.tsx` | Fixed handle sizes; may overflow on small screens. | Medium risk. | Medium | Add viewport‑aware size rules. |
| `dashboard/src/components/ui/scroll-area.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/select.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/separator.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/sheet.tsx` | Off‑canvas component conflicts with baseline. | N/A unless used. | Medium | Avoid using or replace. |
| `dashboard/src/components/ui/sidebar.tsx` | Off‑canvas + collapsible behavior. | Conflicts with baseline. | Medium | Avoid using; keep custom sidebar. |
| `dashboard/src/components/ui/skeleton.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/slider.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/sonner.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/switch.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/table.tsx` | Uses `overflow-x-auto`. | Medium risk: relies on wrapper to prevent overflow. | Medium | Keep overflow wrapper; ensure container sizing. |
| `dashboard/src/components/ui/tabs.tsx` | Tab list may overflow. | Medium risk on small screens. | Medium | Add scroll/stack behavior. |
| `dashboard/src/components/ui/textarea.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/toggle-group.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/toggle.tsx` | No responsive rules. | Low risk. | Low | None. |
| `dashboard/src/components/ui/tooltip.tsx` | No responsive rules. | Low risk. | Low | None. |

---

**Severity Summary (by component entry)**
- Blocker: 1
- High: 16
- Medium: 29
- Low: 41

---

**Prioritized Fix Backlog (From Audit)**
1. **Restore responsive CSS pipeline** (Blocker). Either:
   - Re‑enable Tailwind build with `tailwind.config.*` and `postcss.config.*`, and import `styles/globals.css`, or
   - Add explicit media‑query CSS rules manually for all breakpoint‑dependent utilities.
2. **Replace arbitrary utility dependence** for critical layouts (`grid-cols-[…]`, `w-[…]`, `min-w-[…]`) with explicit CSS rules or stable Tailwind classes that will compile.
3. **Repair list/table toggles** that rely on `hidden md:block` and `md:hidden` so mobile cards and desktop tables both render correctly.
4. **Normalize layout containers**: AppLayout/Sidebar/Header must have stable widths and spacing across breakpoints.
5. **Modal sizing**: ensure dialogs use `max-w-[calc(100%-2rem)]` or responsive max widths and internal scroll.
6. **Typography scale**: re‑establish text sizes that change across breakpoints for headers, cards, and tables.

---

**QA Checklist (Post‑fix Validation)**
- 360/414: no horizontal scroll; sidebar stays left; content wraps cleanly.
- 768: list pages show proper table layout without overflow.
- 1024+: dashboard uses two‑column layout and proper card grids.
- Modals never exceed viewport height; internal scroll enabled.
- Header actions remain visible and aligned; no overlap.

