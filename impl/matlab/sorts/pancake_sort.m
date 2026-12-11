function a = pancake_sort(a)
%PANCAKE_SORT Flip the largest unsorted value to the top, then down into place.
for sz = numel(a):-1:2
    m = 1;
    for i = 2:sz
        if a(i) > a(m)
            m = i;
        end
    end
    if m ~= sz
        if m ~= 1
            a = flip_top(a, m);
        end
        a = flip_top(a, sz);
    end
end
end

function a = flip_top(a, k)
% Reverses a(1:k), the only way pancake sort changes the array.
i = 1;
j = k;
while i < j
    t = a(i);
    a(i) = a(j);
    a(j) = t;
    i = i + 1;
    j = j - 1;
end
end
