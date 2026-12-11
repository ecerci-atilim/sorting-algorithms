# Comb sort: bubble sort over a gap that shrinks by a factor of 1.3.
function comb_sort!(a::Vector{Int64})
    n = length(a)
    gap = n
    swapped = true
    while gap > 1 || swapped
        gap = max(1, gap * 10 ÷ 13)
        swapped = false
        for i in 1:n-gap
            if a[i] > a[i+gap]
                a[i], a[i+gap] = a[i+gap], a[i]
                swapped = true
            end
        end
    end
    return a
end
