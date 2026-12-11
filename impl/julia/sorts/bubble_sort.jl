# Bubble sort with early exit; pass p scans a[1 .. n-p].
function bubble_sort!(a::Vector{Int64})
    n = length(a)
    for p in 0:n-2
        swapped = false
        for j in 1:n-1-p
            if a[j] > a[j+1]
                a[j], a[j+1] = a[j+1], a[j]
                swapped = true
            end
        end
        swapped || break
    end
    return a
end
