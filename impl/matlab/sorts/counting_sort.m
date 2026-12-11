function a = counting_sort(a)
%COUNTING_SORT Stable counting sort over the value range [min, max].
n = numel(a);
if n < 2
    return
end
lo = min(a);
hi = max(a);
counts = zeros(1, hi - lo + 1);
for k = 1:n
    v = a(k) - lo + 1;
    counts(v) = counts(v) + 1;
end
for v = 2:numel(counts)
    counts(v) = counts(v) + counts(v-1);   % counts(v) = last position of value v
end
out = zeros(size(a));
for k = n:-1:1
    x = a(k);
    v = x - lo + 1;
    out(counts(v)) = x;
    counts(v) = counts(v) - 1;
end
a(:) = out;
end
