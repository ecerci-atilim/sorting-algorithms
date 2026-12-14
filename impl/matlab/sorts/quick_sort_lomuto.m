function a = quick_sort_lomuto(a)
%QUICK_SORT_LOMUTO Quick sort with Lomuto partition around the middle element,
%   moved to the end first. Recurses into the smaller part and loops on the
%   larger, so the depth stays O(log n).
a = quick_sort(a, 1, numel(a));
end

function a = quick_sort(a, lo, hi)
% Sorts a(lo:hi), inclusive.
while lo < hi
    [a, p] = lomuto_partition(a, lo, hi);
    if p - lo < hi - p
        a = quick_sort(a, lo, p - 1);
        lo = p + 1;
    else
        a = quick_sort(a, p + 1, hi);
        hi = p - 1;
    end
end
end

function [a, i] = lomuto_partition(a, lo, hi)
% Lomuto partition of a(lo:hi): afterwards a(lo:i-1) < a(i) = pivot <= a(i+1:hi).
m = lo + floor((hi - lo) / 2);
t = a(m);
a(m) = a(hi);
a(hi) = t;
pivot = a(hi);
i = lo;
for j = lo:hi-1
    if a(j) < pivot
        if i ~= j
            t = a(i);
            a(i) = a(j);
            a(j) = t;
        end
        i = i + 1;
    end
end
if i ~= hi
    t = a(i);
    a(i) = a(hi);
    a(hi) = t;
end
end
