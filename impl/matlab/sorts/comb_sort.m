function a = comb_sort(a)
%COMB_SORT Comb sort: bubble sort over a gap that shrinks by a factor of 1.3.
n = numel(a);
gap = n;
swapped = true;
while gap > 1 || swapped
    gap = max(1, floor(gap * 10 / 13));
    swapped = false;
    for i = 1:n-gap
        if a(i) > a(i+gap)
            t = a(i);
            a(i) = a(i+gap);
            a(i+gap) = t;
            swapped = true;
        end
    end
end
end
