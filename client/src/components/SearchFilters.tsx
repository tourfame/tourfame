import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

interface SearchFiltersProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  agencyId?: string;
  onAgencyIdChange?: (value: string | undefined) => void;
  agencies?: Array<{ id: number; name: string }>;
  priceRange: [number, number];
  onPriceRangeChange: (value: [number, number]) => void;
  daysRange: [number, number];
  onDaysRangeChange: (value: [number, number]) => void;
  onApply?: () => void;
  onClear: () => void;
  showApplyButton?: boolean;
  tourCount?: number;
}

export default function SearchFilters({
  searchQuery,
  onSearchQueryChange,
  agencyId,
  onAgencyIdChange,
  agencies,
  priceRange,
  onPriceRangeChange,
  daysRange,
  onDaysRangeChange,
  onApply,
  onClear,
  showApplyButton = true,
  tourCount,
}: SearchFiltersProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">篩選條件</h3>
        <Button variant="ghost" size="sm" onClick={onClear} className="text-sm">
          清除
        </Button>
      </div>

      {/* Search Query */}
      <div>
        <Label htmlFor="search" className="mb-2 block">
          目的地
        </Label>
        <Input
          id="search"
          placeholder="輸入目的地或旅行社名稱"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && e.preventDefault()}
        />
      </div>

      {/* Agency Filter */}
      {onAgencyIdChange && agencies && (
        <div>
          <Label htmlFor="agency" className="mb-2 block">
            旅行社
          </Label>
          <Select
            value={agencyId || "all"}
            onValueChange={(value) => onAgencyIdChange(value === "all" ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="選擇旅行社" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              {agencies.map((agency) => (
                <SelectItem key={agency.id} value={agency.id.toString()}>
                  {agency.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Price Range */}
      <div>
        <Label className="mb-2 block">
          價格範圍: HK${priceRange[0].toLocaleString()} - HK${priceRange[1].toLocaleString()}
        </Label>
        <Slider
          min={0}
          max={200000}
          step={500}
          value={priceRange}
          onValueChange={onPriceRangeChange}
          className="mt-4"
        />
      </div>

      {/* Days Range */}
      <div>
        <Label className="mb-2 block">
          天數: {daysRange[0]} - {daysRange[1]} 天
        </Label>
        <Slider
          min={1}
          max={14}
          step={1}
          value={daysRange}
          onValueChange={onDaysRangeChange}
          className="mt-4"
        />
      </div>

      {/* Apply Button */}
      {showApplyButton && onApply && (
        <Button onClick={onApply} className="w-full">
          套用篩選
        </Button>
      )}

      {/* Tour Count */}
      {tourCount !== undefined && (
        <p className="text-sm text-muted-foreground">
          找到 {tourCount} 個旅行團
        </p>
      )}
    </div>
  );
}
