function a = selection_sort(a)
%SELECTION_SORT Selection sort: swap the first minimum of a(i:n) into position i.
n = numel(a);
for i = 1:n-1
    m = i;
    for j = i+1:n
        if a(j) < a(m)
            m = j;
        end
    end
    if m ~= i
        t = a(i);
        a(i) = a(m);
        a(m) = t;
    end
end
end
