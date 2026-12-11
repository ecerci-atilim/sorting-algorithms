# Insertion sort: shift larger elements right instead of swapping.
function insertion_sort!(a::Vector{Int64})
    for i in 2:length(a)
        key = a[i]
        j = i - 1
        while j >= 1 && a[j] > key
            a[j+1] = a[j]
            j -= 1
        end
        a[j+1] = key
    end
    return a
end
