function a = intro_sort(a)
%INTRO_SORT Intro sort: quick sort with a median-of-three pivot and Hoare partition
%   that switches to heap sort on a range once the depth limit 2 * floor(log2 n)
%   runs out. Ranges of 16 or fewer elements are left for one insertion sort pass
%   over the whole array at the end.
n = numel(a);
if n < 2
    return
end
lg = 0;
m = n;
while m > 1
    m = floor(m / 2);
    lg = lg + 1;
end
a = intro_loop(a, 1, n, 2 * lg);
% The final pass is insertion-sort over the whole array.
for i = 2:n
    key = a(i);
    j = i - 1;
    while j >= 1 && a(j) > key
        a(j+1) = a(j);
        j = j - 1;
    end
    a(j+1) = key;
end
end

function a = intro_loop(a, lo, hi, depth)
% Sorts a(lo:hi), inclusive, down to ranges of 16 or fewer elements.
% Recurses into the smaller part and loops on the larger.
while hi - lo + 1 > 16
    if depth == 0
        a = heap_sort_range(a, lo, hi);
        return
    end
    depth = depth - 1;
    mid = lo + floor((hi - lo) / 2);
    x = a(lo);
    y = a(mid);
    z = a(hi);
    if x < y
        if y < z
            pivot = y;
        elseif x < z
            pivot = z;
        else
            pivot = x;
        end
    elseif x < z
        pivot = x;
    elseif y < z
        pivot = z;
    else
        pivot = y;
    end
    [a, p] = hoare_partition(a, lo, hi, pivot);
    if p - lo < hi - p
        a = intro_loop(a, lo, p, depth);
        lo = p + 1;
    else
        a = intro_loop(a, p + 1, hi, depth);
        hi = p;
    end
end
end

function [a, j] = hoare_partition(a, lo, hi, pivot)
% Hoare partition of a(lo:hi) around the value pivot, as in quick-sort-hoare:
% afterwards a(lo:j) <= pivot <= a(j+1:hi).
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

function a = heap_sort_range(a, lo, hi)
% heap-sort on a(lo:hi): the 1-based heap node k is a(lo - 1 + k).
base = lo - 1;
n = hi - lo + 1;
for i = floor(n / 2):-1:1
    a = sift_down(a, base, i, n);
end
for e = n:-1:2
    t = a(base + 1);
    a(base + 1) = a(base + e);
    a(base + e) = t;
    a = sift_down(a, base, 1, e - 1);
end
end

function a = sift_down(a, base, i, n)
% heap-sort's sift-down on the max-heap of n nodes whose node k is a(base + k);
% the children of node i are 2i and 2i+1.
while true
    child = 2 * i;
    if child > n
        return
    end
    if child + 1 <= n && a(base + child + 1) > a(base + child)
        child = child + 1;
    end
    if a(base + child) <= a(base + i)
        return
    end
    t = a(base + i);
    a(base + i) = a(base + child);
    a(base + child) = t;
    i = child;
end
end
