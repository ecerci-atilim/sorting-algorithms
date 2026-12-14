function a = odd_even_sort(a)
%ODD_EVEN_SORT Odd-even (brick) sort: rounds of an odd phase, then an even phase,
%   until a round makes no swap. The 0-based odd pairs (1,2), (3,4), ... start at
%   the 1-based indices 2, 4, ...; the even pairs (0,1), (2,3), ... at 1, 3, ....
n = numel(a);
swapped = true;
while swapped
    swapped = false;
    for start = [2 1]
        for i = start:2:n-1
            if a(i) > a(i+1)
                t = a(i);
                a(i) = a(i+1);
                a(i+1) = t;
                swapped = true;
            end
        end
    end
end
end
