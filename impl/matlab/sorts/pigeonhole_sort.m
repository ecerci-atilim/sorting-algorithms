function a = pigeonhole_sort(a)
%PIGEONHOLE_SORT One list per possible value, emptied back in key order.
n = numel(a);
if n < 2
    return
end
lo = min(a);
hi = max(a);
holes = cell(1, hi - lo + 1);
for k = 1:n
    x = a(k);
    v = x - lo + 1;
    holes{v}(end+1) = x;
end
k = 0;
for v = 1:numel(holes)
    hole = holes{v};
    for j = 1:numel(hole)
        k = k + 1;
        a(k) = hole(j);
    end
end
end
