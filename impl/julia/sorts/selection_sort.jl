# Selection sort: swap the first minimum of a[i:n] into position i.
function selection_sort!(a::Vector{Int64})
    n = length(a)
    for i in 1:n-1
        m = i
        for j in i+1:n
            if a[j] < a[m]
                m = j
            end
        end
        if m != i
            a[i], a[m] = a[m], a[i]
        end
    end
    return a
end
