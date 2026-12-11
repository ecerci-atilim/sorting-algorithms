function a = heap_sort(a)
%HEAP_SORT Heap sort: Floyd heap construction, then repeated root extraction.
%   1-based max-heap: the children of node i are 2i and 2i+1.
n = numel(a);
for i = floor(n / 2):-1:1
    a = sift_down(a, i, n);
end
for e = n:-1:2
    t = a(1);
    a(1) = a(e);
    a(e) = t;
    a = sift_down(a, 1, e - 1);
end
end

function a = sift_down(a, i, n)
% Moves a(i) down the max-heap a(1:n) until both children are not larger.
while true
    child = 2 * i;
    if child > n
        return
    end
    if child + 1 <= n && a(child + 1) > a(child)
        child = child + 1;
    end
    if a(child) <= a(i)
        return
    end
    t = a(i);
    a(i) = a(child);
    a(child) = t;
    i = child;
end
end
