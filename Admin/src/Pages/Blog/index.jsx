import React, { useContext, useEffect, useState } from 'react'
import { Button } from "@mui/material";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import { AiOutlineEdit } from "react-icons/ai";
import { GoTrash } from "react-icons/go";
import { MyContext } from "../../App";
import { deleteData, fetchDataFromApi } from '../../utils/api';
import HoldToConfirmButton from '../../Components/HoldToConfirmButton';


const columns = [
    {id: "image", label: "IMAGE", minWidth: 100},
    {id: "title", label: "TITLE", minWidth: 200},
    {id: "description", label: "DESCRIPTION", minWidth: 300},
    {id: "action", label: "ACTION", minWidth: 100},
];

export const BlogList = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [blogData, setBlogData] = useState([]);

    const context = useContext(MyContext);

    useEffect(() => {
        getData();
    },[context?.isOpenFullScreenPanel]);

    const getData = () => {
        fetchDataFromApi("/api/blog").then((res) => {
            setBlogData(res?.blogs);
        });
    }

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    }

    const deleteBlog = (id) => {
        deleteData(`/api/blog/${id}`).then((res) => {
            context.alertBox("Success", "Blog deleted successfully");
            getData();
        })
    }

    return (
        <>
        <div className="flex items-center justify-between px-2 py-0 mt-3">
            <h2 className='text-[18px] font-semibold'>
                Blog List
                <span className='font-normal text-[14px]'></span>
            </h2>

            <div className="col w-[25%] ml-auto flex items-center justify-end gap-3">
                <Button className='btn-blue text-white! btn-sm' onClick={(() => context?.setIsOpenFullScreenPanel({
                open: true,
                model: "Add Blog",
                }))}> Add Blog</Button>
            </div>


        </div>

        <div className="card my-4 pt-5 shadow-md sm:rounded-lg bg-white">

                <TableContainer sx={{ maxHeight :440 }}>
                    <Table stickyHeader aria-label='sticky table'>
                        <TableHead>
                            <TableRow>

                                {columns.map((column) => (
                                    <TableCell 
                                        width={column.minWidth}
                                        key={column.id}
                                        align={column.align}
                                    >
                                        {column.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {
                                blogData?.length !== 0 && blogData?.map((item, index) => {
                                    return (
                                        <TableRow key={index}>

                                            <TableCell width={100}>
                                                <div className='flex items-center gap-4 w-30 md:w-50 lg:w-62.5'>
                                                    <div className='img w-full rounded-md overflow-hidden group'>
                                                        <img src={item?.images[0]} 
                                                            className='w-full group-hover:scale-105 transition-all'/>
                                                    </div>
                                                </div>

                                            </TableCell>

                                            <TableCell width={200}>
                                                <span className='text-[15px] font-medium inline-block w-50 sm:w-50 md:w-75'>{item?.title}</span>
                                            </TableCell>

                                            <TableCell width={300}>
                                                <div className='w-62.5 sm:w-50 md:w-75' dangerouslySetInnerHTML={{ __html: item?.description?.substr(0,150)+'...' }} />
                                            </TableCell>

                                            <TableCell width={100}>
                                                <div className="flex items-center gap-1">
                                                    <Button className='w-8.75! h-8.75! bg-[#f1f1f1] border! border-[rgba(0,0,0,0.4)] rounded-full! hover:bg-[#f1f1f1]! min-w-8.75!'
                                                        onClick={() => context.setIsOpenFullScreenPanel({
                                                            open: true,
                                                            model: "Edit Blog",
                                                            id: item?._id
                                                    })}>
                                                        <AiOutlineEdit className='text-[rgba(0,0,0,0.7)] text-[20px]' />
                                                    </Button>

                                                    <HoldToConfirmButton
                                                        className='w-8.75! h-8.75! bg-[#f1f1f1] border! border-[rgba(0,0,0,0.4)] rounded-full! hover:bg-[#f1f1f1]! min-w-8.75!'
                                                        tooltip='Hold to delete blog'
                                                        onConfirm={() => deleteBlog(item?._id)}>
                                                        <GoTrash className='text-[rgba(0,0,0,0.7)] text-[18px]' />
                                                    </HoldToConfirmButton>
                                                </div> 
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            }
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[10, 25, 100]}
                    component="div"
                    count={10}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    className='paginationSmall'
                >
                    
                </TablePagination>
        </div>
        </>
    )
}
