import { Card } from "@/shared/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { ArrowUpDown } from "lucide-react";
import {
  Fragment,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type ListKey = string | number;

export interface TabbedListTab<T, Tab extends string> {
  value: Tab;
  label: string;
  filter: (item: T) => boolean;
}

export interface TabbedListSort<T> {
  value: string;
  label: string;
  compare: (a: T, b: T) => number;
}

interface TabbedListProps<T, Tab extends string, K extends ListKey> {
  title: string;
  // Line under the title, e.g. "2 need attention". A skeleton while loading
  subtitle?: ReactNode;
  data: T[];
  getKey: (item: T) => K;
  tabs: readonly TabbedListTab<T, Tab>[];
  // Owned by the page, which usually shows an empty state for an empty tab
  tab: Tab;
  setTab: (tab: Tab) => void;
  active: K | null;
  setActive: (active: K | null) => void;
  isLoading: boolean;
  // Server totals per tab. Falls back to counting the filtered items
  counts?: Partial<Record<Tab, number>>;
  sortOptions: readonly TabbedListSort<T>[];
  defaultSort?: string;
  sortLabel?: string;
  renderItem: (
    item: T,
    props: { isSelected: boolean; onSelect: () => void },
  ) => ReactNode;
  renderSkeleton: () => ReactNode;
  renderEmpty: (tab: Tab) => ReactNode;
  className?: string;
}

// A card with a sort menu and tabs of selectable items, as in the savings
// goals and loans lists. Filtering and sorting happen on the client, so
// switching tabs doesn't refetch
const TabbedList = <T, Tab extends string, K extends ListKey>({
  title,
  subtitle,
  data,
  getKey,
  tabs,
  tab,
  setTab,
  active,
  setActive,
  isLoading,
  counts,
  sortOptions,
  defaultSort,
  sortLabel = "Sort",
  renderItem,
  renderSkeleton,
  renderEmpty,
  className = "",
}: TabbedListProps<T, Tab, K>) => {
  const [sort, setSort] = useState<string>(
    defaultSort ?? sortOptions[0]?.value ?? "",
  );

  const groups = useMemo(() => {
    const compare = sortOptions.find(
      (option) => option.value === sort,
    )?.compare;
    const sorted = compare ? [...(data ?? [])].sort(compare) : (data ?? []);
    return tabs.map((item) => ({
      ...item,
      items: sorted.filter(item.filter),
    }));
  }, [data, sort, sortOptions, tabs]);

  const itemsOf = (value: Tab) =>
    groups.find((group) => group.value === value)?.items ?? [];

  // Default to the tab's first item when the selection isn't in the visible list
  useEffect(() => {
    const items = groups.find((group) => group.value === tab)?.items ?? [];
    if (!items.some((item) => getKey(item) === active)) {
      setActive(items[0] ? getKey(items[0]) : null);
    }
  }, [groups, tab, active, setActive, getKey]);

  // Last item picked in each tab, so switching back returns to it
  const lastPicked = useRef<Partial<Record<Tab, K>>>({});
  const pick = (key: K) => {
    lastPicked.current[tab] = key;
    setActive(key);
  };

  // Picks the item in the same update as the tab change. Leaving it to the
  // effect above renders the old tab's item for a frame first, which flashes
  // next to the empty state when the new tab has no items
  const changeTab = (next: Tab) => {
    const items = itemsOf(next);
    const remembered = items.find(
      (item) => getKey(item) === lastPicked.current[next],
    );
    const target = remembered ?? items[0];
    setActive(target ? getKey(target) : null);
    setTab(next);
  };

  return (
    // Size containment at 2xl stops the items from setting the row's height:
    // the card stretches to the details panel and the list scrolls inside it,
    // so a long or empty tab doesn't resize the page
    <Card
      className={`md:h-auto 2xl:w-98 2xl:shrink-0 2xl:contain-[size] col-span-1 flex flex-col p-4 gap-3 ${className}`}
    >
      <div className="flex flex-row justify-between items-center gap-2">
        <div className="flex flex-col min-w-0">
          <span className="font-bold">{title}</span>
          {isLoading ? <Skeleton className="mt-1 h-3 w-20" /> : subtitle}
        </div>
        {sortOptions.length > 0 && (
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger
              className="w-32 shrink-0 text-xs h-8"
              aria-label={sortLabel}
            >
              <ArrowUpDown className="size-3.5 shrink-0 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {sortOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
      </div>
      <Tabs
        value={tab}
        onValueChange={(value) => changeTab(value as Tab)}
        className="flex flex-col flex-1 min-h-0"
      >
        <TabsList
          className="grid w-full shrink-0"
          // Inline since Tailwind can't build grid-cols-N from a variable
          style={{
            gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))`,
          }}
        >
          {groups.map(({ value, label, items }) => (
            <TabsTrigger key={value} value={value} className="min-w-0">
              <span className="truncate">{label}</span>
              {isLoading ? (
                <Skeleton className="ms-1.5 h-4 w-4 shrink-0" />
              ) : (
                <span className="ms-1.5 shrink-0 rounded-full bg-muted-foreground/15 px-1.5 text-xs tabular-nums">
                  {counts?.[value] ?? items.length}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map(({ value, items }) => (
          <TabsContent
            key={value}
            value={value}
            // A row from md to 2xl, where the list sits above the details.
            // Padding keeps the selected card's ring from being clipped by the
            // scroll area; the stable gutter stops cards resizing when it scrolls.
            // The min height keeps one card's space so an empty tab doesn't collapse
            className={`flex-1 min-h-32 flex flex-col gap-2 p-1 overflow-x-hidden overflow-y-auto data-[state=inactive]:hidden *:shrink-0 md:flex-row md:overflow-x-auto md:overflow-y-hidden 2xl:flex-col 2xl:overflow-x-hidden 2xl:overflow-y-auto ${isLoading || items.length > 0 ? "md:*:w-72 2xl:*:w-full" : "*:w-full"} ${items.length > 3 ? "[scrollbar-gutter:stable] md:[scrollbar-gutter:auto] 2xl:[scrollbar-gutter:stable]" : ""}`}
          >
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <Fragment key={`${value}-skeleton-${index}`}>
                    {renderSkeleton()}
                  </Fragment>
                ))
              : items.length > 0
                ? items.map((item) => {
                    const key = getKey(item);
                    return (
                      // Fragment, not a wrapper: the list's *: classes and the
                      // cards' scroll-into-view expect them as direct children
                      <Fragment key={key}>
                        {renderItem(item, {
                          isSelected: key === active,
                          onSelect: () => pick(key),
                        })}
                      </Fragment>
                    );
                  })
                : renderEmpty(tab)}
          </TabsContent>
        ))}
      </Tabs>
    </Card>
  );
};

export default TabbedList;

// Fills the list's reserved space when a tab is empty. Kept to one quiet line:
// the details panel has the full explanation and actions, and on small screens
// it sits below the list, so this is what says the tab is empty. flex-1 rather
// than h-full, since the list has no fixed height to fill
export const TabbedListEmpty = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-1 animate-in fade-in-0 duration-200 items-center justify-center rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
    {children}
  </div>
);
