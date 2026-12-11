function a = bubble_sort(a)
%BUBBLE_SORT Bubble sort with early exit; pass p scans a(1 .. n-p).
n = numel(a);
for p = 1:n-1
    swapped = false;
    for j = 1:n-p
        if a(j) > a(j+1)
            t = a(j);
            a(j) = a(j+1);
            a(j+1) = t;
            swapped = true;
        end
    end
    if ~swapped
        break
    end
end
end
