function a = cycle_sort(a)
%CYCLE_SORT Follow each permutation cycle, writing every value straight into place.
n = numel(a);
for start = 1:n-1
    item = a(start);
    pos = place(a, start, item);
    if pos == start
        continue
    end
    while item == a(pos)
        pos = pos + 1;
    end
    held = a(pos);
    a(pos) = item;
    item = held;
    while pos ~= start
        pos = place(a, start, item);
        while item == a(pos)
            pos = pos + 1;
        end
        held = a(pos);
        a(pos) = item;
        item = held;
    end
end
end

function pos = place(a, start, item)
% Final position of item: start plus the number of smaller values after start.
pos = start;
for i = start+1:numel(a)
    if a(i) < item
        pos = pos + 1;
    end
end
end
