function a = radix_sort_lsd(a)
%RADIX_SORT_LSD LSD radix sort, base 10, on keys x - min (so negatives work).
n = numel(a);
if n < 2
    return
end
lo = min(a);
span = max(a) - lo;
out = zeros(size(a));
place = 1;
while floor(span / place) > 0
    counts = zeros(1, 10);
    for k = 1:n
        d = mod(floor((a(k) - lo) / place), 10) + 1;
        counts(d) = counts(d) + 1;
    end
    for d = 2:10
        counts(d) = counts(d) + counts(d-1);
    end
    for k = n:-1:1
        x = a(k);
        d = mod(floor((x - lo) / place), 10) + 1;
        out(counts(d)) = x;
        counts(d) = counts(d) - 1;
    end
    a(:) = out;
    place = place * 10;
end
end
