function a = gravity_sort(a)
%GRAVITY_SORT Bead sort: drop the beads rod by rod, top rod first, toward the end.
n = numel(a);
if n < 2
    return
end
lo = min(a);
m = max(a) - lo;
keys = a - lo;
cnt = zeros(1, m + 1);  % cnt(v+1) = number of keys equal to v
for i = 1:n
    cnt(keys(i) + 1) = cnt(keys(i) + 1) + 1;
end
% a(i) stays lo + the number of beads in row i.
c = 0;                  % beads on rod t = keys > t
for t = m-1:-1:0
    c = c + cnt(t + 2);
    first = n - c + 1;  % 1-based: rows first..n gain a bead
    for i = 1:n
        loses = keys(i) > t;
        gains = i >= first;
        if loses ~= gains
            if gains
                a(i) = a(i) + 1;
            else
                a(i) = a(i) - 1;
            end
        end
    end
end
end
