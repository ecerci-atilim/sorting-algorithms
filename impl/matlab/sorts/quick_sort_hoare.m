function a = quick_sort_hoare(a)
%QUICK_SORT_HOARE Quick sort with Hoare partition around the middle element's value.
%   Recurses into the smaller part and loops on the larger, so the depth stays O(log n).
a = quick_sort(a, 1, numel(a));
end

function a = quick_sort(a, lo, hi)
% Sorts a(lo:hi), inclusive.
while lo < hi
    [a, p] = hoare_partition(a, lo, hi);
    if p - lo < hi - p
        a = quick_sort(a, lo, p);
        lo = p + 1;
    else
        a = quick_sort(a, p + 1, hi);
        hi = p;
    end
end
end

function [a, j] = hoare_partition(a, lo, hi)
% Hoare partition of a(lo:hi): afterwards a(lo:j) <= pivot <= a(j+1:hi).
pivot = a(lo + floor((hi - lo) / 2));
i = lo - 1;
j = hi + 1;
while true
    i = i + 1;
    while a(i) < pivot
        i = i + 1;
    end
    j = j - 1;
    while a(j) > pivot
        j = j - 1;
    end
    if i >= j
        return
    end
    t = a(i);
    a(i) = a(j);
    a(j) = t;
end
end
