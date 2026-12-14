# Odd-even (brick) sort: rounds of an odd phase, then an even phase, until a
# round makes no swap. The 0-based odd pairs (1,2), (3,4), ... start at the
# 1-based indices 2, 4, ...; the even pairs (0,1), (2,3), ... at 1, 3, ....
function odd_even_sort!(a::Vector{Int64})
    n = length(a)
    swapped = true
    while swapped
        swapped = false
        for start in (2, 1)
            for i in start:2:n-1
                if a[i] > a[i+1]
                    a[i], a[i+1] = a[i+1], a[i]
                    swapped = true
                end
            end
        end
    end
    return a
end
