function a = merge_sort_bottom_up(a)
%MERGE_SORT_BOTTOM_UP Bottom-up merge sort: merges neighbouring runs of width
%   1, 2, 4, ... through one auxiliary buffer allocated once. Runs are half-open,
%   a(lo:mid-1) and a(mid:hi-1). Ties take the left element first, so the sort
%   is stable.
n = numel(a);
buf = zeros(size(a));
width = 1;
while width < n
    lo = 1;
    while lo + width <= n
        mid = lo + width;
        hi = min(lo + 2 * width, n + 1);
        buf(lo:hi-1) = a(lo:hi-1);
        i = lo;
        j = mid;
        for k = lo:hi-1
            if j >= hi || (i < mid && buf(i) <= buf(j))
                a(k) = buf(i);
                i = i + 1;
            else
                a(k) = buf(j);
                j = j + 1;
            end
        end
        lo = lo + 2 * width;
    end
    width = width * 2;
end
end
